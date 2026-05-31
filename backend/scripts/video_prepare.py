import os
import cv2
import mediapipe as mp
import numpy as np
import pandas as pd
from tqdm import tqdm

# Path to dataset
VIDEO_ROOT = "../data/raw/Video_Dataset"
OUTPUT_FILE = "../data/processed/video_features.csv"

# Emotion mapping based on RAVDESS naming convention
EMOTION_MAP = {
    1: "neutral", 2: "calm", 3: "happy", 4: "sad",
    5: "angry", 6: "fearful", 7: "disgust", 8: "surprised"
}

mp_face = mp.solutions.face_mesh


def extract_face_features(video_path):
    """Extract average facial landmark vector from first 20 frames."""
    cap = cv2.VideoCapture(video_path)
    face_mesh = mp_face.FaceMesh(max_num_faces=1, refine_landmarks=True)
    frame_count = 0
    vectors = []

    while True:
        ret, frame = cap.read()
        if not ret or frame_count > 20:
            break

        frame_count += 1
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = face_mesh.process(rgb)

        if result.multi_face_landmarks:
            coords = []
            for lm in result.multi_face_landmarks[0].landmark:
                coords.extend([lm.x, lm.y, lm.z])
            vectors.append(coords)

    cap.release()
    face_mesh.close()

    return np.mean(vectors, axis=0) if vectors else None


def process_dataset():
    rows = []

    print("\n🎬 Scanning dataset...")

    # Loop through `Video_Speech_Actor_XX` folders
    for folder in tqdm(os.listdir(VIDEO_ROOT)):
        folder_path = os.path.join(VIDEO_ROOT, folder)

        if not os.path.isdir(folder_path):
            continue

        # Inside each folder → Actor_X folders
        for inner in os.listdir(folder_path):
            actor_path = os.path.join(folder_path, inner)

            if not os.path.isdir(actor_path):
                continue

            # Process video files
            for file in os.listdir(actor_path):
                if not file.lower().endswith((".mp4", ".mkv", ".avi")):
                    continue

                try:
                    emotion_code = int(file.split("-")[2])
                    emotion = EMOTION_MAP.get(emotion_code, "unknown")
                except:
                    print(f"⚠ Skipping file (format error): {file}")
                    continue

                video_path = os.path.join(actor_path, file)
                feature_vector = extract_face_features(video_path)

                if feature_vector is not None:
                    rows.append([file, emotion] + feature_vector.tolist())

    print("\n📁 Saving processed file...")
    df = pd.DataFrame(rows)
    df.columns = ["file", "emotion"] + [f"f{i}" for i in range(df.shape[1] - 2)]
    df.to_csv(OUTPUT_FILE, index=False)

    print("\n✅ Extraction completed!")
    print(f"📄 Output saved: {OUTPUT_FILE}")


if __name__ == "__main__":
    process_dataset()
