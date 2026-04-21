import pandas as pd
import os

from backend.db import insert_prediction


# -----------------------------
# Get project root directory
# -----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(__file__))

# -----------------------------
# Path to dataset
# -----------------------------
file_path = os.path.join(BASE_DIR, "data", "fallback_dataset.csv")

print(f"📂 Loading dataset from: {file_path}")

# -----------------------------
# Load dataset
# -----------------------------
df = pd.read_csv(file_path)

print(f"📊 Loaded {len(df)} rows")


# -----------------------------
# Insert initial data (seed)
# -----------------------------
count = 0

for _, row in df.head(20).iterrows():
    insert_prediction({
        "date": row["date"],
        "slot": int(row["slot"]),
        "kWhDelivered": float(row["kWhDelivered"]),
        "is_weekend": int(row["is_weekend"]),
        "temp_min": float(row["temp_min"]),
        "temp_max": float(row["temp_max"]),
        "temp_mean": float(row["temp_mean"]),
        "is_real": True
    })

    count += 1


print(f"✅ Inserted {count} rows into DB successfully!")