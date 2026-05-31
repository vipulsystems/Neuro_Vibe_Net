import joblib
import os
from tensorflow.keras.models import load_model

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

paths = {
    "audio": os.path.join(BASE_DIR, "models", "audio_model.pkl"),
    "video": os.path.join(BASE_DIR, "models", "video_model.pkl"),
    "behavior": os.path.join(BASE_DIR, "models", "behavior_model.pkl"),
}

audio_model = None
video_model = None
behavior_model = None

def load_audio_model():
    global audio_model
    if audio_model is None:
        audio_model = joblib.load(paths["audio"])
    return audio_model

def load_video_model():
    global video_model
    if video_model is None:
        video_model = joblib.load(paths["video"])
    return video_model

def load_behavior_model():
    global behavior_model
    if behavior_model is None:
        behavior_model = joblib.load(paths["behavior"])
    return behavior_model
