"""
Local Intelligent Classification Engine & Duplicate Detection.
Pure Python, deterministic, rule-based keyword scoring engine.
No external API key required.
"""

from app.services.intelligence.classifier import analyze_complaint, AnalysisResult
from app.services.intelligence.duplicate import find_duplicate_complaints, DuplicateMatch

__all__ = ["analyze_complaint", "AnalysisResult", "find_duplicate_complaints", "DuplicateMatch"]
