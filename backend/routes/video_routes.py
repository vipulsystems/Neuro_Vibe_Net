# backend/routes/video_routes.py

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from datetime import datetime
import os

from auth.deps import require_user
from services.video_feature_extractor import analyze_video_emotion
from database.connection import db

router = APIRouter(
    prefix="/video",
    tags=["Video"],
    dependencies=[Depends(require_user)],
)

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "data", "uploads", "video")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/analyze")
async def analyze_video(
    file: UploadFile = File(...),
    email: str = Form(...),
):
    """
    Analyze video for emotion using DeepFace.
    This endpoint is used when ONLY video is analyzed (not full multimodal).
    """

    # Validate extension
    if not file.filename.lower().endswith((".mp4", ".mov", ".avi", ".mkv", ".webm")):
        raise HTTPException(400, "Unsupported video format")

    # Build path
    filepath = os.path.join(
        UPLOAD_DIR,
        f"{datetime.utcnow().timestamp()}_{file.filename}",
    )

    # Save the video
    try:
        with open(filepath, "wb") as f:
            f.write(await file.read())
    except Exception as e:
        print("File save error:", e)
        raise HTTPException(500, "Could not save video file")

    # Analyze via DeepFace
    try:
        video_result = analyze_video_emotion(filepath)
    except Exception as e:
        print("Video processing error:", e)
        raise HTTPException(500, "Error analyzing video")

    # Save to database
    db.video_sessions.insert_one({
        "email": email,
        "file_path": filepath,
        "result": video_result,
        "created_at": datetime.utcnow(),
    })

    return {
        "status": "success",
        "video_prediction": video_result,
    }
