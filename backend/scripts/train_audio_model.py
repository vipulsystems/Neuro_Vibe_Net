import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report
from xgboost import XGBClassifier
import joblib

DATA_PATH = "../data/processed/audio_features.csv"
MODEL_PATH = "../models/audio_model.pkl"
SCALER_PATH = "../models/audio_scaler.pkl"
ENCODER_PATH = "../models/audio_label_encoder.pkl"

print("📌 Loading audio features...")
df = pd.read_csv(DATA_PATH)

# ---- Detect label column automatically ----
label_col_candidates = ["label", "emotion", "Emotion", "class", "target"]
label_col = next((c for c in label_col_candidates if c in df.columns), None)

if not label_col:
    raise Exception("❌ No label column found. Please check your CSV headers.")

print(f"🎯 Detected label column: {label_col}")

# Numeric feature extraction
numeric_cols = df.select_dtypes(include=['float64', 'int64']).columns.tolist()
numeric_cols = [c for c in numeric_cols if c != label_col]

X = df[numeric_cols]
y_raw = df[label_col]

# Encode labels (happy -> 0, sad -> 1, etc.)
encoder = LabelEncoder()
y = encoder.fit_transform(y_raw)

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print("🚀 Training XGBoost Audio Model...")
model = XGBClassifier(
    n_estimators=200,
    learning_rate=0.1,
    max_depth=6,
    eval_metric="mlogloss"
)
model.fit(X_train_scaled, y_train)

# Evaluation
y_pred = model.predict(X_test_scaled)
print("\n📈 Classification Report:")
print(classification_report(y_test, y_pred, target_names=encoder.classes_))

# Save model artifacts
joblib.dump(model, MODEL_PATH)
joblib.dump(scaler, SCALER_PATH)
joblib.dump(encoder, ENCODER_PATH)

print("\n💾 Saved:")
print(f"✔ Model -> {MODEL_PATH}")
print(f"✔ Scaler -> {SCALER_PATH}")
print(f"✔ Label Encoder -> {ENCODER_PATH}")
print("\n🎉 Audio model training complete!")
