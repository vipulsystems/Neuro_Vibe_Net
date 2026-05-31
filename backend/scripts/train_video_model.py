import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.layers import Dense, LSTM, Conv1D, MaxPooling1D, Flatten, Dropout, BatchNormalization, Input
from tensorflow.keras.models import Sequential
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib
import os

# Paths
DATA_PATH = "../data/processed/video_features.csv"
MODEL_PATH = "../models/video_emotion_model.h5"
LABEL_ENCODER_PATH = "../models/video_label_encoder.pkl"


def load_data():
    print("📁 Loading processed video dataset...")
    df = pd.read_csv(DATA_PATH)

    X = df.drop(columns=["file", "emotion"]).values
    y = df["emotion"].values

    print(f"🔍 Dataset shape: {X.shape}, Labels: {len(set(y))}")

    return X, y


def preprocess(X, y):

    # Reshape for CNN + LSTM (samples, time_steps, features)
    # We treat each row as a sequence of frames, so reshape to (samples, 1, n_features)
    X = X.reshape((X.shape[0], 1, X.shape[1]))

    # Encode labels
    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(y)

    print("🎯 Classes:", label_encoder.classes_)

    return X, y, label_encoder


def build_model(input_shape, num_classes):
    print("🧠 Building CNN + LSTM model...")

    model = Sequential([
        Input(shape=input_shape),

        # Feature extraction via CNN
        Conv1D(128, kernel_size=1, activation="relu"),
        BatchNormalization(),
        MaxPooling1D(pool_size=1),

        # Sequential modeling via LSTM
        LSTM(128, return_sequences=False),
        Dropout(0.3),

        Dense(64, activation="relu"),
        BatchNormalization(),
        Dropout(0.2),

        Dense(num_classes, activation="softmax")
    ])

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    return model


def train():

    X, y = load_data()
    X, y, label_encoder = preprocess(X, y)

    # Save label encoder
    os.makedirs("../models", exist_ok=True)
    joblib.dump(label_encoder, LABEL_ENCODER_PATH)

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = build_model(input_shape=(X.shape[1], X.shape[2]), num_classes=len(set(y)))

    print("\n🚀 Training model...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_test, y_test),
        epochs=20,
        batch_size=16
    )

    print("\n💾 Saving model...")
    model.save(MODEL_PATH)

    print("\n🎉 Training Completed!")
    print(f"📁 Model saved → {MODEL_PATH}")
    print(f"📁 Label encoder saved → {LABEL_ENCODER_PATH}")

    return history


if __name__ == "__main__":
    train()
