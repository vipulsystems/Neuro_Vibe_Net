import os
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
behavior_dir = os.path.join(BASE_DIR, "data/raw/behavior")

print("\n📌 Inspecting behavior dataset columns...\n")

for file in os.listdir(behavior_dir):
    if file.endswith(".csv"):
        path = os.path.join(behavior_dir, file)
        try:
            df = pd.read_csv(path)
            print(f"📄 {file}")
            print(list(df.columns), "\n")
        except Exception as e:
            print(f"❌ Failed to read {file}: {e}")
