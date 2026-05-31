# backend/routes/prediction_routes.py

import os
import json
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from datetime import datetime
from typing import Optional

from auth.deps import require_user
from services.behavior_predictor import predict_behavior
from services.fusion_engine import hybrid_fusion
from services.audio_features import extract_audio_features
from services.predict_utils import predict_audio_from_features
from services.video_feature_extractor import analyze_video_emotion
from database.connection import db

router = APIRouter(
    prefix="/predict",
    tags=["Prediction"],
    dependencies=[Depends(require_user)],
)

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "data", "uploads", "fusion")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/analyze")
async def analyze(
    email: str = Form(...),
    survey_score: float = Form(...),
    behavior_json: str = Form(...),
    audio_file: Optional[UploadFile] = File(None),
    video_file: Optional[UploadFile] = File(None),
):
    # -----------------------
    # Behavior
    # -----------------------
    try:
        behavior_payload = json.loads(behavior_json)
    except:
        raise HTTPException(400, "Invalid behavior JSON")

    behavior_result = predict_behavior(behavior_payload)

    # -----------------------
    # Audio
    # -----------------------
    audio_obj = {"emotion": None, "score": 0, "confidence": 0, "error": None}
    audio_label = None

    if audio_file:
        ext = os.path.splitext(audio_file.filename)[1].lower()

        if ext not in {".wav", ".mp3", ".ogg", ".webm"}:
            raise HTTPException(400, "Unsupported audio format")

        audio_path = os.path.join(
            UPLOAD_DIR, f"{datetime.utcnow().timestamp()}_audio{ext}"
        )

        with open(audio_path, "wb") as f:
            f.write(await audio_file.read())

        try:
            features = extract_audio_features(audio_path)
            audio_obj = predict_audio_from_features(features)
            audio_label = audio_obj.get("emotion")
        except Exception as e:
            audio_obj["error"] = str(e)

        db.audio_sessions.insert_one({
            "email": email,
            "file_path": audio_path,
            "result": audio_obj,
            "created_at": datetime.utcnow(),
        })

    # -----------------------
    # Video
    # -----------------------
    video_obj = {"emotion": None, "score": 0, "confidence": 0, "error": None}
    video_label = None

    if video_file:
        ext = os.path.splitext(video_file.filename)[1].lower()

        if ext not in {".mp4", ".mov", ".avi", ".mkv", ".webm"}:
            raise HTTPException(400, "Unsupported video format")

        video_path = os.path.join(
            UPLOAD_DIR, f"{datetime.utcnow().timestamp()}_video{ext}"
        )

        with open(video_path, "wb") as f:
            f.write(await video_file.read())

        try:
            video_obj = analyze_video_emotion(video_path)
            video_label = video_obj.get("emotion")
        except Exception as e:
            video_obj["error"] = str(e)

        db.video_sessions.insert_one({
            "email": email,
            "file_path": video_path,
            "result": video_obj,
            "created_at": datetime.utcnow(),
        })

    # -----------------------
    # Fusion
    # -----------------------
    analysis = hybrid_fusion(
        survey_score=survey_score,
        behavior_risk_score=behavior_result["risk_score"],
        audio_emotion=audio_label,
        video_emotion=video_label,
    )

    analysis.update({
        "survey_score": survey_score,
        "behavior_score": behavior_result["risk_score"],
        "audio_emotion": audio_label,
        "audio_error": audio_obj.get("error"),
        "video_emotion": video_label,
        "video_error": video_obj.get("reason") or video_obj.get("error"),
    })

    # Save
    db.assessments.insert_one({
        "user_email": email,
        "survey_score": survey_score,
        "behavior": behavior_result,
        "audio": audio_obj,
        "video": video_obj,
        "final_label": analysis["severity"],
        "final_score": analysis["final_score"],
        "created_at": datetime.utcnow(),
    })

    return {
        "status": "success",
        "analysis": analysis,
        "behavior": behavior_result,
        "audio": audio_obj,
        "video": video_obj,
    }
