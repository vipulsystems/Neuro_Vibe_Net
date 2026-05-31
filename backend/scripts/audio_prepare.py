import os
import librosa
import numpy as np
import pandas as pd
from tqdm import tqdm

BASE_DIR = os.path.dirname(__file__)
DATASET_PATH = os.path.join(BASE_DIR, "../data/raw/audio/ravdess")
OUTPUT_FILE = os.path.join(BASE_DIR, "../data/processed/audio_features.csv")

# RAVDESS Emotion Mapping
EMOTION_MAP = {
    1: "neutral",
    2: "calm",
    3: "happy",
    4: "sad",
    5: "angry",
    6: "fearful",
    7: "disgust",
    8: "surprised"
}

def extract_features(audio, sr):
    """Extract MFCCs + Chroma + Spectral Contrast features"""
    mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=40).mean(axis=1)
    chroma = np.mean(librosa.feature.chroma_stft(y=audio, sr=sr).T, axis=0)
    contrast = np.mean(librosa.feature.spectral_contrast(y=audio, sr=sr).T, axis=0)

    return np.concatenate([mfcc, chroma, contrast]).tolist()


def process_audio():
    rows = []

    print("\n🎵 Extracting audio features...\n")

    for root, dirs, files in os.walk(DATASET_PATH):
        for file in tqdm(files):
            if file.endswith(".wav"):
                path = os.path.join(root, file)

                emotion_code = int(file.split("-")[2])
                emotion = EMOTION_MAP.get(emotion_code, "unknown")

                signal, sr = librosa.load(path)
                features = extract_features(signal, sr)

                rows.append([file, emotion] + features)

    feature_count = len(rows[0]) - 2
    columns = ["file", "emotion"] + [f"f{i}" for i in range(feature_count)]

    df = pd.DataFrame(rows, columns=columns)
    df.to_csv(OUTPUT_FILE, index=False)

    print(f"\n✅ Saved extracted features → {OUTPUT_FILE}")


if __name__ == "__main__":
    process_audio()
