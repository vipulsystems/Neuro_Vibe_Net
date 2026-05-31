from fastapi import APIRouter, Depends, HTTPException
from auth.deps import require_user
from datetime import datetime
from database.connection import db


router = APIRouter(dependencies=[Depends(require_user)])


router = APIRouter(tags=["Survey"])

@router.post("/submit")
def submit_survey(payload: dict):
    email = payload.get("email")
    responses = payload.get("responses")

    if not email or not responses:
        raise HTTPException(400, "Missing email or responses")

    try:
        phq9_score = sum(responses.get("phq9", []))
        gad7_score = sum(responses.get("gad7", []))
        sleep_score = sum(responses.get("sleep", []))
        social_score = sum(responses.get("social", []))
    except Exception:
        raise HTTPException(400, "Invalid survey format")

    total = phq9_score + gad7_score + sleep_score + social_score

    if total >= 40:
        risk = "HIGH"
    elif total >= 20:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    survey_doc = {
        "email": email,
        "phq9_score": phq9_score,
        "gad7_score": gad7_score,
        "sleep_score": sleep_score,
        "social_score": social_score,
        "overall_score": total,
        "risk_level": risk,
        "submitted_at": datetime.utcnow()
    }

    db.surveys.insert_one(survey_doc)
    db.users.update_one(
        {"email": email},
        {
            "$set": {"risk_flag": risk, "last_updated": datetime.utcnow()},
            "$inc": {"completed_surveys": 1}
        }
    )

    return {"message": "Survey saved", "risk": risk, "overall_score": total}


