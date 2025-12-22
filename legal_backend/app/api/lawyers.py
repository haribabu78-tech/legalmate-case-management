from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from sqlmodel import Session, select
from pydantic import BaseModel

from app.auth import get_current_user
from app.database import get_session
from app.models import Document, User
from app.services.lawyer_retriever import recommend_lawyers_for_document, _load_lawyers

# Use include_router(prefix="/api/lawyers") from main.py — keep router prefix-free
router = APIRouter(tags=["lawyers"])


@router.get("/recommend/{document_id}")
def recommend_for_document(document_id: int, city: Optional[str] = None, top_n: Optional[int] = 5, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    # verify document exists and belongs to user
    doc = session.get(Document, document_id)
    if not doc or doc.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")

    if not doc.content or not doc.content.strip():
        raise HTTPException(status_code=400, detail="Document has no extracted content")

    recs = recommend_lawyers_for_document(doc.content, top_n=top_n, city=city)
    # normalize returned records to frontend-friendly shape
    return [_normalize_lawyer(l) for l in recs]


class RecommendRequest(BaseModel):
    text: str
    city: Optional[str] = None
    top_n: Optional[int] = 5


@router.post("/recommend_by_text")
def recommend_by_text(req: RecommendRequest):
    recs = recommend_lawyers_for_document(req.text, top_n=req.top_n or 5, city=req.city)
    return [_normalize_lawyer(l) for l in recs]


@router.get("/all")
def list_all_lawyers(city: Optional[str] = None, specialization: Optional[str] = None):
    """Return all lawyers from the dataset. Optional filters: `city`, `specialization`."""
    lawyers = _load_lawyers()
    if city:
        lawyers = [l for l in lawyers if l.get("city") and l.get("city").lower() == city.lower()]
    if specialization:
        spec = specialization.lower()
        lawyers = [l for l in lawyers if any(spec == s.lower() for s in l.get("specializations", []))]

    # Normalize each lawyer record to include fields expected by frontend
    normalized = [_normalize_lawyer(l) for l in lawyers]
    return normalized


def _normalize_lawyer(lawyer: dict) -> dict:
    """Transform a raw lawyer record into the shape expected by the frontend.

    Frontend expects keys like: id, name, specialization (single), specializations,
    verified, availability, consultation_fee (or fee), experience, rating, reviews,
    location, responseTime, successRate, expertise (array), languages (array), cases
    """
    # basic identity
    lid = lawyer.get("id") or lawyer.get("_id") or lawyer.get("name")
    name = lawyer.get("name") or "Unknown"
    city = lawyer.get("city") or lawyer.get("location") or "Unknown"

    specializations = lawyer.get("specializations") or lawyer.get("specialization") or []
    if isinstance(specializations, str):
        specializations = [specializations]
    specialization = specializations[0] if specializations else (lawyer.get("specialty") or "General")

    expertise = lawyer.get("skills") or lawyer.get("expertise") or []
    if isinstance(expertise, str):
        expertise = [expertise]

    # sensible defaults
    consultation_fee = lawyer.get("consultation_fee") or lawyer.get("fee") or 1500
    try:
        consultation_fee = int(consultation_fee)
    except Exception:
        consultation_fee = 1500

    experience = lawyer.get("experience") or 5
    try:
        experience = int(experience)
    except Exception:
        experience = 5

    rating = float(lawyer.get("rating") or 4.5)
    reviews = int(lawyer.get("reviews") or 10)
    response_time = lawyer.get("responseTime") or lawyer.get("response_time") or "1 day"
    success_rate = int(lawyer.get("successRate") or lawyer.get("success_rate") or 80)
    languages = lawyer.get("languages") or ["English"]
    if isinstance(languages, str):
        languages = [languages]
    cases = int(lawyer.get("cases") or lawyer.get("cases_handled") or 0)

    return {
        "id": lid,
        "name": name,
        "specialization": specialization,
        "specializations": specializations,
        "verified": bool(lawyer.get("verified", False)),
        "availability": lawyer.get("availability", "online"),
        "consultation_fee": consultation_fee,
        "fee": consultation_fee,
        "experience": experience,
        "rating": rating,
        "reviews": reviews,
        "location": city,
        "responseTime": response_time,
        "successRate": success_rate,
        "expertise": expertise,
        "languages": languages,
        "cases": cases,
    }
