# backend/services/fusion_engine.py

from typing import Optional, Dict, Any
from services.predict_utils import emotion_to_score

FUSION_VERSION = "v1.1"


def hybrid_fusion(
    survey_score: float,
    behavior_risk_score: float,
    audio_emotion: Optional[str] = None,
    video_emotion: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Multimodal fusion for mental health scoring.
    Combines survey, behavior, audio emotion, video emotion
    into a 0–100 final score + severity label.
    """

    # Normalize survey + behavior from 0–100 → 0–1
    survey_norm = max(0.0, min(1.0, float(survey_score) / 100.0))
    behavior_norm = max(0.0, min(1.0, float(behavior_risk_score) / 100.0))

    # If audio/video is missing → treat as NEUTRAL instead of 0.0
    if audio_emotion:
        audio_norm = emotion_to_score(audio_emotion)
    else:
        audio_norm = emotion_to_score("neutral")   # 0.25 baseline

    if video_emotion:
        video_norm = emotion_to_score(video_emotion)
    else:
        video_norm = emotion_to_score("neutral")   # 0.25 baseline

    # Weighting
    w_behavior = 0.4
    w_survey = 0.3
    w_audio = 0.15
    w_video = 0.15

    # Final normalized score
    final_norm = (
        w_behavior * behavior_norm +
        w_survey * survey_norm +
        w_audio * audio_norm +
        w_video * video_norm
    )

    final_norm = max(0.0, min(1.0, final_norm))
    final_score = round(final_norm * 100.0, 1)

    # Severity bands
    if final_norm < 0.25:
        severity = "Stable"
    elif final_norm < 0.45:
        severity = "Mild"
    elif final_norm < 0.65:
        severity = "Moderate"
    elif final_norm < 0.85:
        severity = "Severe"
    else:
        severity = "Critical"

    return {
        "fusion_version": FUSION_VERSION,
        "final_score": final_score,
        "severity": severity,

        "components": {
            "survey_score": round(float(survey_score), 1),
            "behavior_score": round(float(behavior_risk_score), 1),
            "audio_score": round(audio_norm * 100.0, 1),
            "video_score": round(video_norm * 100.0, 1),
        },

        # compatibility with frontend
        "audio_detected": audio_emotion or "Not detected",
        "video_detected": video_emotion or "Not detected",
    }
