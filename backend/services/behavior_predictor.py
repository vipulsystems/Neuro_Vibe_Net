# backend/services/behavior_predictor.py

from typing import Dict, Any
import pandas as pd
from datetime import datetime

from database.connection import db
from services.predict_utils import (
    behavior_model,
    behavior_scaler,
    behavior_label_encoder,
    behavior_feature_encoders,
)

# -------------------------------
# 1️⃣ Helper: slider → rule-based risk (your old logic)
# -------------------------------

def _rule_based_score(behavior: Dict[str, float]) -> Dict[str, Any]:
    """
    Reuse your original handcrafted scoring on the 0–10 sliders.
    Expecting keys like:
      - sleep_quality       (0-10, higher = better)
      - energy_level        (0-10, higher = better)
      - social_withdrawal   (0-10, higher = worse)
      - concentration       (0-10, higher = better)
      - irritability        (0-10, higher = worse)
      - self_esteem         (0-10, higher = better)
    """

    # Default safe values if something is missing
    sleep_quality = float(behavior.get("sleep_quality", 5))
    energy_level = float(behavior.get("energy_level", 5))
    social_withdrawal = float(behavior.get("social_withdrawal", 5))
    concentration = float(behavior.get("concentration", 5))
    irritability = float(behavior.get("irritability", 5))
    self_esteem = float(behavior.get("self_esteem", 5))

    # Normalize: things where high is good (0–10 -> 0–100)
    positive = (sleep_quality + energy_level + concentration + self_esteem) / 4.0
    positive_score = (positive / 10.0) * 100.0

    # Normalize: things where high is bad (0–10 -> 0–100)
    negative = (social_withdrawal + irritability) / 2.0
    negative_score = (negative / 10.0) * 100.0

    # Aggregate risk: high negative + low positive = higher risk
    raw_risk = (0.6 * negative_score) + (0.4 * (100.0 - positive_score))

    # Clamp to [0, 100]
    risk_score = max(0.0, min(100.0, raw_risk))

    if risk_score >= 70:
        risk_label = "HIGH"
    elif risk_score >= 40:
        risk_label = "MEDIUM"
    else:
        risk_label = "LOW"

    return {
        "risk_score": round(risk_score, 1),
        "risk_label": risk_label,
        "positive_score": round(positive_score, 1),
        "negative_score": round(negative_score, 1),
    }


# -------------------------------
# 2️⃣ ML-based scoring using behavior_model.pkl
# -------------------------------

def _ml_score_from_rule(rule_score: float) -> Dict[str, Any]:
    """
    Use your trained RandomForest behavior_model on *real* data format:
        X = [score, category]
    where:
        - score    = numeric (we reuse rule-based risk_score)
        - category = one of ['ANXIETY', 'DEPRESSION', 'PHQ9', 'STRESS']

    Here we fix category='STRESS' to be consistent and simple.
    """

    # Build ML input
    payload = {
        "score": float(rule_score),
        "category": "STRESS",
    }

    df = pd.DataFrame([payload])

    # Encode the 'category' column with the stored LabelEncoder
    cat_encoder = behavior_feature_encoders.get("category")
    if cat_encoder is not None:
        try:
            df["category"] = cat_encoder.transform(df["category"])
        except Exception as e:
            # If somehow label unknown, fall back to first known category
            # This should not normally happen because we used 'STRESS'
            df["category"] = cat_encoder.transform([cat_encoder.classes_[0]])

    # Ensure correct column order: ['score', 'category']
    df_model = df[["score", "category"]]

    # Scale and predict
    X_scaled = behavior_scaler.transform(df_model)
    y_prob = behavior_model.predict_proba(X_scaled)[0]
    idx = int(y_prob.argmax())
    label = behavior_label_encoder.inverse_transform([idx])[0]
    confidence = float(y_prob[idx])

    # Map label -> 0–100 risk scale for fusion
    # These labels come from data_prepare + train_behavior_model
    RISK_MAP = {
        "NORMAL": 20.0,
        "MEDIUM": 50.0,
        "HIGH": 80.0,
    }
    risk_score_ml = RISK_MAP.get(label.upper(), 50.0)

    # Log ML usage
    db.model_logs.insert_one({
        "model_name": "behavior_model",
        "version": "behavior_v1.0",
        "raw_input_score": rule_score,
        "category": payload["category"],
        "prediction_label": label,
        "risk_score_ml": risk_score_ml,
        "confidence": confidence,
        "timestamp": datetime.utcnow(),
    })

    return {
        "ml_label": label,
        "ml_risk_score": risk_score_ml,
        "ml_confidence": confidence,
    }


# -------------------------------
# 3️⃣ Public function used by routes (prediction_routes.py)
# -------------------------------

def predict_behavior(behavior: Dict[str, float]) -> Dict[str, Any]:
    """
    This is what prediction_routes imports and uses.

    Input: slider dict from frontend (behavior_json):
        {
            "sleep_quality": 0–10,
            "energy_level": 0–10,
            "social_withdrawal": 0–10,
            "concentration": 0–10,
            "irritability": 0–10,
            "self_esteem": 0–10
        }

    Output: unified risk for fusion_engine.hybrid_fusion()
        {
            "risk_score": 0–100,
            "risk_label": "LOW" | "MEDIUM" | "HIGH",
            "confidence": <0–1>,
            "details": { ... },
            "model_version": "behavior_hybrid_v1.0"
        }
    """

    # 1) Rule-based score from sliders (0–100)
    rule = _rule_based_score(behavior)

    # 2) ML score using your trained RandomForest on (score, category)
    ml = _ml_score_from_rule(rule["risk_score"])

    # 3) Combine both into final risk score (still 0–100)
    #    You can tweak these weights later if you like.
    final_risk = 0.5 * rule["risk_score"] + 0.5 * ml["ml_risk_score"]

    # Final label taken from ML (since that's trained on real dataset)
    final_label = ml["ml_label"]

    return {
        "risk_score": round(final_risk, 1),
        "risk_label": final_label,
        "confidence": ml["ml_confidence"],
        "details": {
            "rule_based_risk_score": rule["risk_score"],
            "rule_based_label": rule["risk_label"],
            "positive_score": rule["positive_score"],
            "negative_score": rule["negative_score"],
            "ml_risk_score": ml["ml_risk_score"],
            "ml_label": ml["ml_label"],
        },
        "model_version": "behavior_hybrid_v1.0",
    }
