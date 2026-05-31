# backend/services/predict_utils.py

import joblib
import numpy as np
import os
from datetime import datetime

from database.connection import db

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

# -------------------------------
# VERSION TAGS
# -------------------------------
BEHAVIOR_MODEL_VERSION = "behavior_v1.0"
AUDIO_MODEL_VERSION = "audio_v1.0"
FUSION_VERSION = "fusion_v1.0"

# -------------------------------
# LOAD MODELS (ONCE)
# -------------------------------
# Behavior (RandomForest on [score, category])
behavior_model = joblib.load(os.path.join(MODEL_DIR, "behavior_model.pkl"))
behavior_scaler = joblib.load(os.path.join(MODEL_DIR, "behavior_scaler.pkl"))
behavior_label_encoder = joblib.load(os.path.join(MODEL_DIR, "behavior_label_encoder.pkl"))
behavior_feature_encoders = joblib.load(os.path.join(MODEL_DIR, "behavior_feature_encoders.pkl"))

# Audio (XGBoost + StandardScaler + LabelEncoder)
audio_model = joblib.load(os.path.join(MODEL_DIR, "audio_model.pkl"))
audio_scaler = joblib.load(os.path.join(MODEL_DIR, "audio_scaler.pkl"))
audio_label_encoder = joblib.load(os.path.join(MODEL_DIR, "audio_label_encoder.pkl"))


# -------------------------------
# HELPERS
# -------------------------------

def emotion_to_score(emotion: str) -> float:
    """
    Map emotion labels -> stress score in [0,1].
    Used for both audio + video.
    """
    if not emotion:
        return 0.0

    e = str(emotion).strip().lower()

    low_stress = {"neutral", "calm", "happy"}
    mid_stress = {"surprised"}
    high_stress = {"sad", "angry", "fear", "fearful", "disgust"}

    if e in low_stress:
        return 0.25
    if e in mid_stress:
        return 0.5
    if e in high_stress:
        return 0.8
    if e in {"not detected", "n/a", "none"}:
        return 0.0

    # default mid
    return 0.5


def final_fusion_score(behavior_score: float, audio_score: float, video_score: float) -> float:
    """
    Kept for compatibility (if you want to reuse it),
    but hybrid_fusion in fusion_engine is the main logic.
    All inputs assumed in [0,1].
    """
    return (0.4 * behavior_score) + (0.25 * audio_score) + (0.35 * video_score)


def score_to_final_label(score: float) -> str:
    """
    score in [0,1]
    """
    if score < 0.25:
        return "Stable / Normal"
    if score < 0.45:
        return "Mild Risk"
    if score < 0.65:
        return "Moderate Risk"
    if score < 0.85:
        return "High Risk"
    return "Critical / Emergency"


# -------------------------------
# AUDIO PREDICTION
# -------------------------------

def predict_audio_from_features(feature_vector: np.ndarray) -> dict:
    """
    Predict emotion from pre-extracted audio features.
      - feature_vector length must match audio_scaler.mean_.shape[0]
    """
    X_scaled = audio_scaler.transform([feature_vector])
    prob = audio_model.predict_proba(X_scaled)[0]
    idx = int(np.argmax(prob))
    label = audio_label_encoder.inverse_transform([idx])[0]
    confidence = float(prob[idx])
    score = emotion_to_score(label)

    # Log usage
    db.model_logs.insert_one({
        "model_name": "audio_model",
        "version": AUDIO_MODEL_VERSION,
        "emotion": label,
        "score": score,
        "confidence": confidence,
        "timestamp": datetime.utcnow(),
    })

    return {
        "model_version": AUDIO_MODEL_VERSION,
        "emotion": label,
        "score": score,
        "confidence": confidence,
    }


# -------------------------------
# FUSION LOGGING
# -------------------------------

def save_fused_prediction(user_email: str, fused_payload: dict):
    fused_payload["user_email"] = user_email
    fused_payload["fusion_version"] = FUSION_VERSION
    fused_payload["created_at"] = datetime.utcnow()

    db.predictions.insert_one(fused_payload)

    db.model_logs.insert_one({
        "model_name": "fusion_model",
        "version": FUSION_VERSION,
        "final_score": fused_payload.get("final_score"),
        "final_label": fused_payload.get("final_label"),
        "timestamp": datetime.utcnow(),
    })
