# backend/routes/audio_routes.py

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
import os
from datetime import datetime
import joblib

from database.connection import db
from auth.deps import require_user

from services.audio_features import extract_audio_features
from services.predict_utils import predict_audio_from_features

router = APIRouter(dependencies=[Depends(require_user)])

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "data", "uploads", "audio")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/analyze")
async def analyze_audio(
    file: UploadFile = File(...),
    email: str = Form(...)
):
    # Validate extension
    if not file.filename.lower().endswith((".wav", ".mp3", ".ogg", ".webm")):
        raise HTTPException(400, "Unsupported audio format")

    # Save upload
    filepath = os.path.join(
        UPLOAD_DIR,
        f"{datetime.utcnow().timestamp()}_{file.filename}"
    )

    with open(filepath, "wb") as f:
        f.write(await file.read())

    # Extract features + predict
    try:
        features = extract_audio_features(filepath)
        prediction = predict_audio_from_features(features)
    except Exception as e:
        print("Audio prediction error:", e)
        raise HTTPException(500, "Error processing audio")

    # Log
    db.audio_sessions.insert_one({
        "email": email,
        "file_path": filepath,
        "result": prediction,
        "created_at": datetime.utcnow()
    })

    return {
        "message": "Audio analyzed successfully",
        "audio_prediction": prediction
    }
