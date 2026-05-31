# backend/routes/therapist_routes.py

from fastapi import APIRouter, Depends, HTTPException, Query
from urllib.parse import unquote
from auth.deps import require_user
from database.connection import db
from bson import ObjectId
import math

router = APIRouter(
    prefix="/therapist",
    tags=["Therapist"],
    dependencies=[Depends(require_user)],
)

# SEVERITY RANKING
SEVERITY_ORDER = {
    "stable normal": 0,
    "stable": 0,
    "mild": 1,
    "mild risk": 1,
    "moderate": 2,
    "moderate risk": 2,
    "severe": 3,
    "high risk": 3,
    "critical": 4,
    "critical emergency": 4,
    "critical / emergency": 4,
}


def fix_id(doc):
    """Convert MongoDB ObjectId → string for JSON output."""
    if not doc:
        return doc
    doc["_id"] = str(doc["_id"])
    return doc


@router.get("/match/{email}")
def match_therapist(
    email: str,
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=50),
    city: str = Query(None),
):
    """
    Match user with therapists + pagination + city filter.
    Example:
      GET /therapist/match/test@gmail.com?page=2&limit=5&city=Mumbai
    """
    email = unquote(email)

    # Get user's most recent mental health result
    pred = db.assessments.find_one(
        {"user_email": email},
        sort=[("created_at", -1)]
    )

    if not pred:
        raise HTTPException(404, "No screening report found for this user")

    severity = pred.get("final_label", "Stable").lower().replace(" / ", " ")
    level = SEVERITY_ORDER.get(severity, 0)

    # Load all therapists
    therapists = list(db.therapists.find({}))
    therapists = [fix_id(t) for t in therapists]

    # Filter by severity level
    filtered = [t for t in therapists if level >= t["min_severity_level"]]

    # Filter by city if provided
    if city:
        city = city.lower().strip()
        filtered = [t for t in filtered if t["city"].lower() == city]

    # --------------------------
    # PAGINATION LOGIC
    # --------------------------
    total = len(filtered)
    total_pages = max(1, math.ceil(total / limit))

    if page > total_pages:
        page = total_pages

    start = (page - 1) * limit
    end = start + limit
    paginated = filtered[start:end]

    return {
        "status": "success",
        "user_email": email,
        "severity": pred.get("final_label"),
        "severity_level": level,
        "total_matches": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
        "next_page": page + 1 if page < total_pages else None,
        "prev_page": page - 1 if page > 1 else None,
        "results": paginated,
    }
