"""
NeuroVibeNet Data Preparation Script
Cleans and standardizes Mental Health Datasets for ML.
"""

import os
import pandas as pd
from tqdm import tqdm
import warnings

try:
    import librosa
except:
    librosa = None
    warnings.warn("librosa not installed — audio preprocessing skipped.")


BASE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(BASE, "data/raw")
PROCESSED = os.path.join(BASE, "data/processed")

behavior_dir = os.path.join(RAW, "behavior")
audio_dir = os.path.join(RAW, "audio")

os.makedirs(PROCESSED, exist_ok=True)



# -----------------------------------------------------
# 1️⃣ BEHAVIORAL DATA PROCESSING
# -----------------------------------------------------
def map_risk(score, scale_type):
    """Assign clinical categories."""

    if pd.isna(score):
        return "UNKNOWN"

    score = float(score)

    # PHQ-9 cutoff rules
    if scale_type == "PHQ9":
        if score <= 4: return "NORMAL"
        if score <= 9: return "MEDIUM"
        if score <= 14: return "MEDIUM"
        if score <= 19: return "HIGH"
        return "HIGH"

    # Generic Anxiety/Stress/Depression Scale (already categorized)
    if score <= 25: return "NORMAL"
    if score <= 50: return "MEDIUM"
    return "HIGH"



def process_behavioral():
    print("\n Processing Behavioral Files...\n")

    behavioral_data = []

    for file in os.listdir(behavior_dir):
        if not file.endswith(".csv"): continue

        path = os.path.join(behavior_dir, file)
        print(f"📄 Loading {file}")

        df = pd.read_csv(path)
        df.columns = df.columns.str.strip()

        # Identify dataset type
        if "PHQ" in file.upper():
            category = "PHQ9"
            score_col = "PHQ-9 Score"

        elif "anxiety" in file.lower():
            category = "ANXIETY"
            score_col = "Anxiety Value"

        elif "depression" in file.lower():
            category = "DEPRESSION"
            score_col = "Depression Value"

        elif "stress" in file.lower():
            category = "STRESS"
            score_col = "Stress Value"
        else:
            continue

        if score_col not in df.columns:
            print(f"⚠ {score_col} missing in {file}, skipping.")
            continue

        df = df[[score_col]].copy()
        df["category"] = category
        df.rename(columns={score_col: "score"}, inplace=True)
        df["risk_level"] = df["score"].apply(lambda x: map_risk(x, category))

        behavioral_data.append(df)

    if not behavioral_data:
        print("⚠ No behavioral files processed!")
        return

    final_df = pd.concat(behavioral_data, ignore_index=True)
    out = os.path.join(PROCESSED, "behavior_features.csv")
    final_df.to_csv(out, index=False)

    print(f"Behavioral Data Saved → {out}")


# -----------------------------------------------------
# 2️⃣ OPTIONAL: AUDIO FEATURE EXTRACTION
# -----------------------------------------------------
def extract_audio_features(fpath):
    y, sr = librosa.load(fpath, sr=22050)
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40).mean(axis=1)
    return mfcc


def process_audio():
    if librosa is None:
        print("\n⚠ librosa missing → skipping audio dataset.\n")
        return

    print("\n🎤 Extracting Audio Features...\n")
    rows = []

    for root, _, files in os.walk(audio_dir):
        for f in tqdm(files):
            if f.endswith((".wav", ".mp3")):
                fpath = os.path.join(root, f)

                emotion = "unknown"
                if "-" in f:
                    emotion = f.split("-")[2]  # RAVDESS pattern

                features = extract_audio_features(fpath)
                rows.append([f, emotion] + list(features))

    if rows:
        df = pd.DataFrame(rows, columns=["file", "label"] + [f"f{i}" for i in range(40)])
        df.to_csv(os.path.join(PROCESSED, "audio_features.csv"), index=False)
        print("✅ Audio Data Saved → data/processed/audio_features.csv")


# -----------------------------------------------------
# RUNNER
# -----------------------------------------------------
if __name__ == "__main__":
    print("\n🚀 Starting Dataset Preparation...\n")
    process_behavioral()
    process_audio()
    print("\n🎉 DONE! Ready for Model Training.\n")
