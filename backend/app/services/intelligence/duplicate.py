"""
Lightweight local duplicate detection using Jaccard token similarity & location overlap.
Does NOT require external vector databases or embedding APIs.
"""

import re
from typing import List, NamedTuple, Set
from sqlalchemy.orm import Session

from app.models.complaint import Complaint


class DuplicateMatch(NamedTuple):
    complaint_id: int
    ref_number: str
    title: str
    location: str
    status: str
    similarity_score: float
    reason: str


STOP_WORDS: Set[str] = {
    "a", "an", "the", "in", "on", "at", "to", "for", "of", "with", "by", "from",
    "up", "about", "into", "over", "after", "is", "are", "was", "were", "be",
    "been", "being", "have", "has", "had", "do", "does", "did", "but", "and",
    "or", "if", "because", "as", "until", "while", "this", "that", "these",
    "those", "my", "our", "your", "it", "its", "not", "no", "can", "could",
    "would", "should", "please", "help", "issue", "problem", "there"
}


def _tokenize(text: str) -> Set[str]:
    cleaned = re.sub(r"[^\w\s]", " ", text.lower())
    words = [w for w in cleaned.split() if len(w) > 1 and w not in STOP_WORDS]
    return set(words)


def _jaccard_similarity(set1: Set[str], set2: Set[str]) -> float:
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return intersection / union if union > 0 else 0.0


def find_duplicate_complaints(
    db: Session,
    title: str,
    description: str,
    location: str,
    threshold: float = 0.28,
    limit: int = 5,
) -> List[DuplicateMatch]:
    """
    Compare input complaint against recent database complaints using Jaccard token similarity.
    """
    input_text = f"{title} {description}"
    input_tokens = _tokenize(input_text)
    input_loc_tokens = _tokenize(location)

    if not input_tokens:
        return []

    # Fetch recent complaints (limit to last 100 for fast in-memory comparison)
    recent_complaints = db.query(Complaint).order_by(Complaint.created_at.desc()).limit(100).all()

    matches: List[DuplicateMatch] = []

    for comp in recent_complaints:
        comp_text = f"{comp.title} {comp.description}"
        comp_tokens = _tokenize(comp_text)
        comp_loc_tokens = _tokenize(comp.location)

        # Base text similarity
        text_sim = _jaccard_similarity(input_tokens, comp_tokens)

        # Location overlap bonus
        loc_sim = _jaccard_similarity(input_loc_tokens, comp_loc_tokens) if input_loc_tokens else 0.0
        
        # Combined score calculation
        # If location matches or overlaps strongly, boost similarity score
        if loc_sim > 0.5:
            combined_score = round((text_sim * 0.75) + (loc_sim * 0.25), 2)
        else:
            combined_score = round(text_sim, 2)

        if combined_score >= threshold:
            reason = f"{int(combined_score * 100)}% content overlap"
            if loc_sim > 0.5:
                reason += f" in matching location ({comp.location})"

            matches.append(
                DuplicateMatch(
                    complaint_id=comp.id,
                    ref_number=comp.ref_number,
                    title=comp.title,
                    location=comp.location,
                    status=comp.status,
                    similarity_score=combined_score,
                    reason=reason,
                )
            )

    # Sort matches by highest similarity score first
    matches.sort(key=lambda m: m.similarity_score, reverse=True)
    return matches[:limit]
