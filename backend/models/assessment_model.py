from datetime import datetime

def assessment_doc(
    email: str,
    survey_score: float,
    behavior: dict,
    audio: dict,
    video: dict,
    final_label: str,
    final_score: float,
    fusion_version: str
):
    return {
        "user_email": email,
        "survey_score": survey_score,
        "behavior": behavior,
        "audio": audio,
        "video": video,
        "final_label": final_label,
        "final_score": final_score,
        "fusion_version": fusion_version,
        "created_at": datetime.utcnow(),
    }
