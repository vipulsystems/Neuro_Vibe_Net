# backend/models/survey_model.py

from datetime import datetime

def survey_doc(email: str, answers: list, score: int):
    return {
        "email": email,
        "answers": answers,
        "score": score,
        "created_at": datetime.utcnow()
    }
