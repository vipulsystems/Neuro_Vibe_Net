# backend/routes/reminder_routes.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import datetime, timedelta
from auth.deps import require_user
from database.connection import db

router = APIRouter(
    prefix="/reminders",
    tags=["Reminders"],
    dependencies=[Depends(require_user)],
)


class ReminderCreate(BaseModel):
    title: str
    note: str | None = None
    schedule_iso: str  # ISO date string from frontend


@router.post("")
def create_reminder(payload: ReminderCreate, user=Depends(require_user)):
    try:
        schedule_dt = datetime.fromisoformat(payload.schedule_iso)
    except Exception:
        raise HTTPException(400, "Invalid datetime format")

    doc = {
        "user_email": user["email"],
        "title": payload.title,
        "note": payload.note,
        "schedule_at": schedule_dt,
        "created_at": datetime.utcnow(),
        "done": False,
    }
    db.reminders.insert_one(doc)
    return {"message": "Reminder created"}


@router.get("")
def list_reminders(user=Depends(require_user)):
    now = datetime.utcnow()
    upcoming = list(
        db.reminders.find(
            {
                "user_email": user["email"],
                "schedule_at": {"$gte": now - timedelta(days=1)},
            }
        ).sort("schedule_at", 1)
    )

    for r in upcoming:
        r["_id"] = str(r["_id"])

    return {"items": upcoming}
