"""
Deterministic local complaint classifier.
Analyzes complaint title, description, and location using keyword sets and rule scoring.
"""

import re
from typing import Dict, List, NamedTuple, Set


class AnalysisResult(NamedTuple):
    category: str
    priority: str
    department: str
    keywords: List[str]
    confidence: float
    reason: str


# Category dictionary mapping to matching keywords
CATEGORY_KEYWORDS: Dict[str, Set[str]] = {
    "IT / Network": {
        "wifi", "wi-fi", "internet", "network", "router", "bandwidth", "ethernet",
        "connection", "connectivity", "intranet", "portal", "dns", "ip", "wlan",
        "online", "lag", "disconnect", "slow internet", "no internet"
    },
    "IT / Equipment": {
        "projector", "laptop", "computer", "pc", "printer", "monitor", "display",
        "screen", "mouse", "keyboard", "hardware", "cpu", "ups", "hdmi", "cable",
        "speaker", "mic", "microphone", "lab pc", "desktop"
    },
    "Maintenance": {
        "fan", "ac", "air conditioner", "cooling", "water", "pipe", "leak", "leaking",
        "light", "bulb", "tube light", "electricity", "socket", "switch", "door",
        "window", "lock", "chair", "bench", "table", "desk", "flush", "toilet",
        "tap", "sink", "washroom", "bathroom", "plumbing", "elevator", "lift",
        "wall", "paint", "roof", "seepage"
    },
    "Hostel": {
        "hostel", "room", "mess", "food", "dormitory", "warden", "hot water",
        "bed", "mattress", "room cleaning", "laundry", "geyser", "drinking water",
        "mess food", "hostel gate", "curfew", "roommate"
    },
    "Administration": {
        "id card", "library card", "certificate", "fee", "fees", "payment",
        "receipt", "fine", "transcript", "admission", "document", "verification",
        "bus", "transport", "scholarship", "bonafide", "hall ticket", "clearance"
    },
    "Academic": {
        "exam", "examination", "schedule", "timetable", "grade", "marks",
        "attendance", "syllabus", "assignment", "lab manual", "quiz", "lecture",
        "professor", "faculty", "teacher", "credits", "re-evaluation", "portal marks"
    },
    "Security": {
        "theft", "stolen", "lost", "security", "guard", "gate", "access card",
        "trespassing", "harassment", "emergency", "fire", "safety", "threat",
        "cctv", "camera", "unauthorized", "suspicious", "danger", "hazard"
    },
}

# Category -> Recommended Department mapping
CATEGORY_DEPARTMENT_MAP: Dict[str, str] = {
    "IT / Network": "IT Support",
    "IT / Equipment": "IT Support",
    "Maintenance": "Facilities",
    "Hostel": "Hostel Administration",
    "Academic": "Academic Office",
    "Administration": "Administration",
    "Security": "Security",
    "Other": "General Support",
}

# Priority keyword sets
PRIORITY_CRITICAL_KEYWORDS: Set[str] = {
    "safety", "emergency", "fire", "dangerous", "security threat", "gas leak",
    "short circuit", "electric shock", "violent", "break-in", "hazard", "life threat",
    "smoke", "explosion", "injury", "blood", "medical"
}

PRIORITY_HIGH_KEYWORDS: Set[str] = {
    "outage", "exam", "cannot access", "major equipment failure", "multiple users",
    "down", "no water", "blackout", "total failure", "urgent", "broken lock",
    "theft", "stolen", "exam tomorrow", "server crash", "flooding"
}

PRIORITY_MEDIUM_KEYWORDS: Set[str] = {
    "repeated", "partially", "service degradation", "slow", "intermittent",
    "noisy", "flickering", "delayed", "leak", "not working properly", "broken chair"
}

PRIORITY_LOW_KEYWORDS: Set[str] = {
    "minor", "suggestion", "cosmetic", "inquiry", "request", "feedback",
    "optional", "paint", "enhancement", "information"
}


def _tokenize(text: str) -> List[str]:
    """Clean and tokenize input text into lowercase n-grams / words."""
    cleaned = re.sub(r"[^\w\s-]", " ", text.lower())
    words = [w for w in cleaned.split() if len(w) > 1]
    return words


def analyze_complaint(title: str, description: str, location: str) -> AnalysisResult:
    """
    Perform local deterministic keyword and rule scoring analysis on complaint inputs.
    """
    full_text = f"{title} {description} {location}".lower()
    words = _tokenize(full_text)
    words_set = set(words)

    # 1. Category Classification
    category_scores: Dict[str, int] = {}
    category_matched_keywords: Dict[str, List[str]] = {}

    for cat, kw_set in CATEGORY_KEYWORDS.items():
        matched = []
        for kw in kw_set:
            if " " in kw or "-" in kw:
                if kw in full_text:
                    matched.append(kw)
            else:
                if kw in words_set:
                    matched.append(kw)
        
        if matched:
            category_scores[cat] = len(matched)
            category_matched_keywords[cat] = matched

    if category_scores:
        best_category = max(category_scores.items(), key=lambda item: item[1])[0]
        matched_category_kws = category_matched_keywords[best_category]
    else:
        best_category = "Other"
        matched_category_kws = []

    # 2. Priority Detection
    critical_matches = [kw for kw in PRIORITY_CRITICAL_KEYWORDS if kw in full_text or kw in words_set]
    high_matches = [kw for kw in PRIORITY_HIGH_KEYWORDS if kw in full_text or kw in words_set]
    medium_matches = [kw for kw in PRIORITY_MEDIUM_KEYWORDS if kw in full_text or kw in words_set]
    low_matches = [kw for kw in PRIORITY_LOW_KEYWORDS if kw in full_text or kw in words_set]

    all_matched_keywords = list(dict.fromkeys(
        matched_category_kws + critical_matches + high_matches + medium_matches + low_matches
    ))

    if critical_matches:
        priority = "CRITICAL"
    elif high_matches:
        priority = "HIGH"
    elif medium_matches:
        priority = "MEDIUM"
    elif low_matches:
        priority = "LOW"
    else:
        # Default priority rules based on category
        if best_category in ("Security",):
            priority = "HIGH"
        elif best_category in ("IT / Network", "Maintenance"):
            priority = "MEDIUM"
        else:
            priority = "LOW"

    # 3. Department Assignment
    department = CATEGORY_DEPARTMENT_MAP.get(best_category, "General Support")

    # 4. Confidence Score Calculation
    total_kw_count = len(all_matched_keywords)
    if best_category == "Other":
        confidence = 0.45
    else:
        # Base 0.60 + 0.08 per matched keyword up to 0.95
        confidence = min(0.95, round(0.60 + (0.08 * total_kw_count), 2))

    # 5. Reasoning String Generation
    if all_matched_keywords:
        kw_str = ", ".join(all_matched_keywords[:5])
        reason = (
            f"Rule Engine matched keywords: [{kw_str}]. "
            f"Assigned to category '{best_category}' ({department}) with {priority} priority."
        )
    else:
        reason = (
            f"No specific keywords matched. Assigned default category '{best_category}' "
            f"and department '{department}' with {priority} priority."
        )

    return AnalysisResult(
        category=best_category,
        priority=priority,
        department=department,
        keywords=all_matched_keywords,
        confidence=confidence,
        reason=reason,
    )
