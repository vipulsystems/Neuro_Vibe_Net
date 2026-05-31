# backend/routes/report_routes.py
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from auth.deps import require_user
from database.connection import db
from datetime import datetime
import io
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
    dependencies=[Depends(require_user)],
)


@router.get("/latest/{email}")
def latest_report(email: str):
    """
    Generate PDF report for latest fused prediction of a user.
    """
    doc = db.predictions.find_one(
        {"user_email": email},
        sort=[("created_at", -1)]
    )
    if not doc:
        raise HTTPException(404, "No predictions found for this user")

    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 50
    p.setFont("Helvetica-Bold", 18)
    p.drawString(50, y, "NeuroVibeNet - Mental Health Report")

    y -= 40
    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"User: {doc.get('user_email', '')}")
    y -= 20
    p.drawString(50, y, f"Generated at: {datetime.utcnow().isoformat()} UTC")

    y -= 40
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, "Overall Assessment")
    y -= 25
    p.setFont("Helvetica", 12)
    p.drawString(60, y, f"Final Label: {doc.get('final_label', 'N/A')}")
    y -= 20
    p.drawString(60, y, f"Final Score: {doc.get('final_score', 'N/A')} / 100")

    behavior = doc.get("behavior", {})
    audio = doc.get("audio", {})
    video = doc.get("video", {})

    y -= 40
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, "Components")
    p.setFont("Helvetica", 12)

    y -= 25
    p.drawString(
        60, y,
        f"Behavior Risk: {behavior.get('risk_label', 'N/A')} (score={behavior.get('risk_score', 'N/A')})"
    )

    y -= 20
    p.drawString(
        60, y,
        f"Audio Emotion: {audio.get('emotion', 'N/A')} (score={audio.get('score', 'N/A')})"
    )

    y -= 20
    p.drawString(
        60, y,
        f"Video Emotion: {video.get('emotion', 'N/A')} (score={video.get('score', 'N/A')})"
    )

    y -= 40
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, "Note")
    y -= 20
    p.setFont("Helvetica", 11)
    p.drawString(
        60, y,
        "This AI-based screening is not a medical diagnosis. "
    )
    y -= 15
    p.drawString(
        60, y,
        "Please consult a licensed professional for clinical decisions."
    )

    p.showPage()
    p.save()
    buffer.seek(0)

    filename = f"NeuroVibeNet_Report_{email}_{datetime.utcnow().date()}.pdf"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
