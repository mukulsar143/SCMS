"""
Unit tests for the Local Intelligent Classifier and Duplicate Detection Engine.
"""

from app.services.intelligence.classifier import analyze_complaint
from app.services.intelligence.duplicate import _jaccard_similarity, _tokenize


def test_classifier_it_network():
    res = analyze_complaint(
        title="Wi-Fi router offline",
        description="The Wi-Fi network internet connection is completely down in the library.",
        location="Library 2nd Floor",
    )
    assert res.category == "IT / Network"
    assert res.department == "IT Support"
    assert "wifi" in res.keywords or "internet" in res.keywords or "network" in res.keywords
    assert res.confidence > 0.6


def test_classifier_critical_priority():
    res = analyze_complaint(
        title="Fire hazard and emergency short circuit",
        description="Electric switch board in lab room 101 started smoking and short circuit fire danger.",
        location="Academic Block Room 101",
    )
    assert res.priority == "CRITICAL"
    assert res.confidence >= 0.7


def test_classifier_maintenance():
    res = analyze_complaint(
        title="Water leak in washroom pipe",
        description="The sink tap water pipe is leaking continuously on the floor.",
        location="Hostel Block A",
    )
    assert res.category in ("Maintenance", "Hostel")
    assert res.department in ("Facilities", "Hostel Administration")


def test_jaccard_similarity_exact_overlap():
    set1 = _tokenize("Wi-Fi network connection down in hostel room")
    set2 = _tokenize("Wi-Fi network connection down in hostel room")
    score = _jaccard_similarity(set1, set2)
    assert score == 1.0


def test_jaccard_similarity_partial_overlap():
    set1 = _tokenize("Wi-Fi network connection down in hostel room 302")
    set2 = _tokenize("Projector display broken in seminar hall 2")
    score = _jaccard_similarity(set1, set2)
    assert score < 0.2
