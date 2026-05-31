import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
import joblib

print("📌 Loading cleaned dataset...")

df = pd.read_csv("../data/processed/behavior_features.csv")

# === SELECT LABEL COLUMN ===
label_column = "risk_level"

# Separate features and label
X = df.drop(columns=[label_column])
y = df[label_column]

# ---- AUTO DETECT & ENCODE NON-NUMERIC COLUMNS ----
encoding_map = {}

for col in X.columns:
    if X[col].dtype == "object":  # categorical string feature
        le = LabelEncoder()
        X[col] = le.fit_transform(X[col])
        encoding_map[col] = le  # store encoder

print(f"🔄 Encoded categorical columns: {list(encoding_map.keys())}")

# Encode label
label_encoder = LabelEncoder()
y = label_encoder.fit_transform(y)

# Scale input features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.2, random_state=42
)

# Train model
print("🤖 Training behavior classifier...")
model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(X_train, y_train)

accuracy = model.score(X_test, y_test)
print(f"🎉 Training Completed — Accuracy: {accuracy:.2%}")

# Save artifacts
joblib.dump(model, "../models/behavior_model.pkl")
joblib.dump(label_encoder, "../models/behavior_label_encoder.pkl")
joblib.dump(scaler, "../models/behavior_scaler.pkl")
joblib.dump(encoding_map, "../models/behavior_feature_encoders.pkl")

print("📁 Model + encoders saved in /models folder.")
