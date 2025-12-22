"""
lawyer_retriever.py

Simple, local lawyer recommender used by the API.

This module no longer scrapes remote sites by default. Instead it loads
lawyer records from a local JSON file (`data/lawyers.json`) and provides
two main helpers:

- `classify_document_type(text)` - lightweight keyword-based classifier
  that returns a best-fit legal area (e.g. 'criminal', 'civil').
- `recommend_lawyers_for_text(text, top_n=5, city=None)` - returns a
  scored list of lawyers from the local dataset that best match the
  document's legal area and optional city filter.

The implementation is intentionally simple so it can be extended to use
an ML classifier or external services later.
"""

import json
import os
from typing import List, Dict, Optional, Tuple

# Basic mapping of keywords -> legal area
SPECIALIZATION_KEYWORDS = {
    "criminal": ["criminal", "crime", "murder", "ipc", "ndps", "theft"],
    "civil": ["civil", "property", "contract", "tort", "easement"],
    "family": ["family", "divorce", "matrimonial", "custody", "alimony"],
    "corporate": ["company", "corporate", "shareholder", "merger", "acquisition"],
    "tax": ["tax", "gst", "income tax", "taxation"],
    "labour": ["labour", "employment", "worker", "industrial dispute"],
    "consumer": ["consumer", "defect", "consumer forum"]
}


def _load_lawyers(path: Optional[str] = None) -> List[Dict]:
    """Load lawyers from a JSON file in the repo `data/` directory."""
    base = os.getcwd()
    data_path = path or os.path.join(base, "data", "lawyers.json")
    try:
        with open(data_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return []


def classify_document_type(text: str) -> Optional[str]:
    """Return the best-matching legal area for `text` using keyword counts."""
    if not text:
        return None
    text_l = text.lower()
    scores = {k: 0 for k in SPECIALIZATION_KEYWORDS.keys()}
    for area, keywords in SPECIALIZATION_KEYWORDS.items():
        for kw in keywords:
            scores[area] += text_l.count(kw)

    # pick the area with the highest score, require at least 1 hit
    best = max(scores.items(), key=lambda x: x[1])
    return best[0] if best[1] > 0 else None


def _score_lawyer(lawyer: Dict, area: Optional[str], city: Optional[str]) -> float:
    """Compute a simple score for a lawyer given the desired `area` and `city`.

    Scores:
    - +2 if area is in lawyer.specializations
    - +1 for each keyword match in lawyer.skills
    - +1 if city matches (case-insensitive)
    """
    score = 0.0
    if area and area in [s.lower() for s in lawyer.get("specializations", [])]:
        score += 2.0
    # skill matches
    doc_keywords = SPECIALIZATION_KEYWORDS.get(area, []) if area else []
    for sk in lawyer.get("skills", []):
        skl = sk.lower()
        for kw in doc_keywords:
            if kw in skl:
                score += 1.0
    # city boost
    if city and lawyer.get("city") and city.lower() == lawyer.get("city").lower():
        score += 1.0
    return score


def recommend_lawyers_for_text(text: str, top_n: int = 5, city: Optional[str] = None) -> List[Dict]:
    """Return top N recommended lawyers for the provided document text."""
    lawyers = _load_lawyers()
    area = classify_document_type(text)

    scored: List[Tuple[float, Dict]] = []
    for l in lawyers:
        score = _score_lawyer(l, area, city)
        if score > 0:
            scored.append((score, l))

    # if we didn't find any scored lawyers, fallback to area-less matching (same city)
    if not scored and city:
        for l in lawyers:
            if l.get("city") and l.get("city").lower() == city.lower():
                scored.append((0.1, l))

    # sort and take top_n
    scored.sort(key=lambda x: x[0], reverse=True)
    return [l for _, l in scored[:top_n]]


def recommend_lawyers_for_document(document_text: str, top_n: int = 5, city: Optional[str] = None) -> List[Dict]:
    return recommend_lawyers_for_text(document_text, top_n=top_n, city=city)


if __name__ == "__main__":
    # quick demo when run directly
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--city", help="optional city to filter")
    parser.add_argument("--file", help="path to text file to classify and recommend")
    args = parser.parse_args()
    text = ""
    if args.file:
        with open(args.file, "r", encoding="utf-8") as f:
            text = f.read()
    recs = recommend_lawyers_for_document(text, top_n=10, city=args.city)
    for r in recs:
        print(r)
