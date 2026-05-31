# backend/services/audio_features.py

import numpy as np
import librosa
import subprocess
import os
from services.predict_utils import audio_scaler


def ensure_wav(path: str) -> str:
    """
    Convert audio to WAV 22kHz mono for consistent processing.
    """
    wav_path = path.rsplit(".", 1)[0] + ".wav"

    cmd = [
        "ffmpeg",
        "-y",
        "-i", path,
        "-vn",
        "-acodec", "pcm_s16le",
        "-ac", "1",
        "-ar", "22050",
        wav_path,
    ]

    subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    if not os.path.exists(wav_path) or os.path.getsize(wav_path) < 1000:
        raise ValueError("Audio conversion failed or file too small.")

    return wav_path


def extract_audio_features(path: str) -> np.ndarray:
    """
    Extracts EXACTLY 39 features:
    - MFCC 13 mean
    - Delta 13 mean
    - Delta-Delta 13 mean
    Always returns a vector of size 39.
    """

    path = ensure_wav(path)

    y, sr = librosa.load(path, sr=22050, duration=10)
    y, _ = librosa.effects.trim(y, top_db=30)

    # If too short → produce neutral zero vector.
    if len(y) < 1000:
        return np.zeros(39, dtype=np.float32)

    # 13 MFCC
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    mfcc_mean = mfcc.mean(axis=1)

    # 13 Delta
    delta = librosa.feature.delta(mfcc)
    delta_mean = delta.mean(axis=1)

    # 13 Delta-Delta
    delta2 = librosa.feature.delta(mfcc, order=2)
    delta2_mean = delta2.mean(axis=1)

    # 39-dim feature vector
    feat = np.concatenate([mfcc_mean, delta_mean, delta2_mean])

    # Safety check → must be exactly 39 dims
    feat = feat[:39]

    return feat.astype(np.float32)
