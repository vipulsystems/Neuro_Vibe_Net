# backend/routes/admin_routes.py
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from auth.deps import require_admin
from database.connection import db
from io import StringIO
import csv
from datetime import datetime

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)


@router.get("/users")
def list_users(limit: int = 50, skip: int = 0):
    """
    List registered users (admin-only).
    """
    users_cursor = db.users.find({}, {"password": 0}).skip(skip).limit(limit)
    users = []
    for u in users_cursor:
        u["_id"] = str(u["_id"])
        users.append(u)

    return {"count": len(users), "items": users}


@router.get("/predictions")
def list_predictions(email: str | None = None, limit: int = 50, skip: int = 0):
    """
    List fused predictions for all users OR filtered by user email.
    """
    query = {}
    if email:
        query["user_email"] = email

    cursor = db.predictions.find(query).sort("created_at", -1).skip(skip).limit(limit)
    items = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        items.append(doc)

    return {"count": len(items), "items": items}


@router.get("/export/predictions")
def export_predictions_csv():
    """
    Export all fused predictions in CSV format for analysis / research.
    """
    cursor = db.predictions.find().sort("created_at", -1)

    output = StringIO()
    writer = csv.writer(output)

    header = [
        "user_email",
        "final_label",
        "final_score",
        "behavior_label",
        "behavior_score",
        "audio_emotion",
        "audio_score",
        "video_emotion",
        "video_score",
        "model_version",
        "created_at",
    ]
    writer.writerow(header)

    for doc in cursor:
        behavior = doc.get("behavior", {})
        audio = doc.get("audio", {})
        video = doc.get("video", {})

        row = [
            doc.get("user_email"),
            doc.get("final_label"),
            doc.get("final_score"),
            behavior.get("risk_label"),
            behavior.get("risk_score"),
            audio.get("emotion"),
            audio.get("score"),
            video.get("emotion"),
            video.get("score"),
            doc.get("fusion_version"),
            doc.get("created_at").isoformat() if doc.get("created_at") else "",
        ]
        writer.writerow(row)

    output.seek(0)
    filename = f"neurovibenet_predictions_{datetime.utcnow().date()}.csv"

    return StreamingResponse(
        output,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
