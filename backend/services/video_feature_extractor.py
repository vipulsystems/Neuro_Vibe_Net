# backend/services/video_feature_extractor.py

import cv2
from facial_emotion_recognition import EmotionRecognition
import numpy as np


def analyze_video_emotion(video_path: str) -> dict:
    """
    Extract emotion from video using facial_emotion_recognition (OpenCV-backed, No TensorFlow).
    Returns { emotion, score, confidence, reason }
    """

    try:
        cap = cv2.VideoCapture(video_path)

        if not cap.isOpened():
            return {
                "emotion": None,
                "score": 0,
                "confidence": 0,
                "reason": "Cannot open video"
            }

        frame_count = 0
        detected_emotion = None
        confidence = 0

        # Initialize the lightweight engine (uses pure OpenCV/PyTorch CPU landmarks)
        er = EmotionRecognition(device='cpu')

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            frame_count += 1

            # Skip frames for speed
            if frame_count % 5 != 0:
                continue

            try:
                # Recognize facial expressions on the raw BGR frame directly
                # Returns the modified frame along with an array of face dictionaries
                frame_analyzed = er.recognise_emotion(frame, return_type='dict')

                if frame_analyzed:
                    # Snag the first face found on the frame
                    first_face = frame_analyzed[0]
                    
                    # facial_emotion_recognition returns a dictionary mapping emotion string to a decimal score
                    # e.g., {'angry': 0.01, 'happy': 0.85, ...}
                    detected_emotion = max(first_face, key=first_face.get)
                    confidence = float(first_face[detected_emotion] * 100)
                    break

            except Exception as e:
                print("Face feature parsing error:", e)
                continue

        cap.release()

        if detected_emotion is None:
            return {
                "emotion": None,
                "score": 0,
                "confidence": 0,
                "reason": "No face detected"
            }

        # Map emotion → stress score
        stress_map = {
            "happy": 0.2,
            "neutral": 0.3,
            "surprise": 0.4,
            "sad": 0.7,
            "fear": 0.8,
            "angry": 0.8,
            "disgust": 0.7
        }

        score = stress_map.get(detected_emotion.lower(), 0.5)

        return {
            "emotion": detected_emotion,
            "score": score,
            "confidence": confidence,
            "reason": None
        }

    except Exception as e:
        return {
            "emotion": None,
            "score": 0,
            "confidence": 0,
            "reason": str(e)
        }