# backend/routes/recording_routes.py
import os
import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from datetime import datetime
from typing import Optional
from auth.deps import require_user
from database.connection import db

router = APIRouter(prefix="/recording", tags=["Recording"], dependencies=[Depends(require_user)])

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "data", "uploads", "recordings")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/session")
async def save_recording_session(
    email: str = Form(...),
    prompts_json: str = Form(...),
    duration_seconds: int = Form(...),
    notes: str = Form(""),
    video_file: Optional[UploadFile] = File(None),
    audio_file: Optional[UploadFile] = File(None),
):
    """
    Save recording metadata and optional uploaded files to disk and MongoDB.
    prompts_json should be a JSON string: list of {prompt, shown_at, spoke, speak_at, speak_rms}
    """

    try:
        # parse prompts JSON (store as-is)
        import json
        prompts = json.loads(prompts_json)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid prompts_json: {e}")

    # Save files (if provided)
    video_path = None
    audio_path = None

    # helper to save
    def save_upload_file(upload: UploadFile, subdir="video"):
        if upload is None:
            return None
        ext = os.path.splitext(upload.filename)[1] or ".webm"
        fname = f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{uuid.uuid4().hex}{ext}"
        subdir_path = os.path.join(UPLOAD_DIR, subdir)
        os.makedirs(subdir_path, exist_ok=True)
        target = os.path.join(subdir_path, fname)
        with open(target, "wb") as f:
            f.write(upload.file.read())
        return os.path.relpath(target, BASE_DIR)

    try:
        if video_file:
            video_file.file.seek(0)
            video_path = save_upload_file(video_file, subdir="video")
        if audio_file:
            audio_file.file.seek(0)
            audio_path = save_upload_file(audio_file, subdir="audio")
    except Exception as e:
        # log and continue (we still save metadata)
        print("File save error:", e)

    session_doc = {
        "user_email": email,
        "prompts": prompts,
        "duration_seconds": int(duration_seconds),
        "notes": notes,
        "video_path": video_path,
        "audio_path": audio_path,
        "created_at": datetime.utcnow(),
    }

    res = db.recording_sessions.insert_one(session_doc)

    return {"status": "ok", "session_id": str(res.inserted_id)}
