import numpy as np
import joblib
from tensorflow.keras.models import load_model
import os
from datetime import datetime

from src.simulation import run_simulation
from src.optimization import optimize_chargers
from src.recommendation.engine import generate_control_actions
from backend.db import get_recent_data, insert_prediction, get_fallback_for_slot
from backend.weather import get_weather_forecast
from src.ml.preprocess import build_features


# -----------------------------
# Load models
# -----------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))

lstm_model = load_model(
    os.path.join(BASE_DIR, "models/lstm_model.h5"),
    compile=False
)

cat_model = joblib.load(
    os.path.join(BASE_DIR, "models/hybrid_catboost_model.pkl")
)

scaler_X = joblib.load(
    os.path.join(BASE_DIR, "models/scaler_X.pkl")
)

scaler_y = joblib.load(
    os.path.join(BASE_DIR, "models/scaler_y.pkl")
)


def predict():
    try:
        # -----------------------------
        # 1. Get system time
        # -----------------------------
        now = datetime.now()
        hour = now.hour

        current_slot = hour // 4
        predicted_slot = (current_slot + 1) % 6
        predicted_hour = (hour + 4) % 24
        end_hour = ((predicted_slot + 1) * 4) % 24
        today = now.date().isoformat()

        # -----------------------------
        # 2. Fetch DB data
        # -----------------------------
        df = get_recent_data(limit=50)

        # -----------------------------
        # 3. HANDLE MISSING SLOTS ✅
        # -----------------------------
        last_row = df.iloc[-1]
        last_slot = int(last_row["slot"])

        missing_slots = []
        s = (last_slot + 1) % 6

        while s != current_slot:
            missing_slots.append(s)
            s = (s + 1) % 6

        # fill missing slots
        for missing_slot in missing_slots:
            fallback = get_fallback_for_slot(missing_slot)

            if fallback:
                insert_prediction({
                    "date": today,
                    "slot": missing_slot,
                    **fallback
                })

        # ✅ IMPORTANT: refresh DB after insert
        if missing_slots:
            df = get_recent_data(limit=50)

        # -----------------------------
        # 4. Get FORECAST weather
        # -----------------------------
        weather = get_weather_forecast(predicted_hour)

        # -----------------------------
        # 5. Build base features
        # -----------------------------
        base_features = build_features(df, predicted_hour, weather)

        # -----------------------------
        # 6. Prepare LSTM sequence
        # -----------------------------
        df_features = df.copy()

        df_features['slot_sin'] = np.sin(2 * np.pi * df_features['slot'] / 6)
        df_features['slot_cos'] = np.cos(2 * np.pi * df_features['slot'] / 6)

        df_features['prev_slot_demand'] = df_features['kWhDelivered'].shift(1)
        df_features['prev_day_same_slot'] = df_features.groupby('slot')['kWhDelivered'].shift(1)
        df_features['prev2_slot_demand'] = df_features['kWhDelivered'].shift(2)
        df_features['prev3_slot_demand'] = df_features['kWhDelivered'].shift(3)

        df_features['rolling_mean_3'] = df_features['kWhDelivered'].rolling(3).mean()
        df_features['rolling_mean_6'] = df_features['kWhDelivered'].rolling(6).mean()
        df_features['rolling_std_6'] = df_features['kWhDelivered'].rolling(6).std()

        df_features = df_features.dropna()

        # safety check
        if len(df_features) < 12:
            raise Exception("Not enough data for LSTM (need 12 timesteps)")

        feature_cols = [
            'slot',
            'slot_sin',
            'slot_cos',
            'is_weekend',
            'prev_slot_demand',
            'prev_day_same_slot',
            'prev2_slot_demand',
            'prev3_slot_demand',
            'rolling_mean_3',
            'rolling_mean_6',
            'rolling_std_6',
            'temp_min',
            'temp_max',
            'temp_mean'
        ]

        sequence = df_features[feature_cols].tail(12).values

        sequence_scaled = scaler_X.transform(sequence)
        sequence_scaled = sequence_scaled.reshape(
            1,
            sequence_scaled.shape[0],
            sequence_scaled.shape[1]
        )

        # -----------------------------
        # 7. LSTM prediction
        # -----------------------------
        lstm_pred_scaled = lstm_model.predict(sequence_scaled, verbose=0)
        lstm_pred = scaler_y.inverse_transform(lstm_pred_scaled)[0][0]

        # -----------------------------
        # 8. CatBoost prediction
        # -----------------------------
        final_features = np.hstack((base_features, [[lstm_pred]]))
        demand = cat_model.predict(final_features)[0]

        # -----------------------------
        # 9. Simulation + Optimization
        # -----------------------------
        vehicles = max(0, int(demand / 7))
        sim_result = run_simulation(vehicles)
        best_config = optimize_chargers(vehicles)
        control = generate_control_actions(
        demand=demand,
        vehicles=vehicles,
        sim_result=sim_result,
        best_config=best_config
    )

        return {
            "status": "success",
            "hour": hour,
            "predicted_slot": predicted_slot,
            "slot_range": f"{predicted_slot*4}:00 - {end_hour}:00",

            "demand_kwh": round(float(demand), 2),
            "vehicles": vehicles,

            "vehicles_note": "vehicles estimated assuming ~7 kWh per vehicle",

            "simulation": sim_result,
            "optimization": best_config,
            "control": control,

            "forecast_weather": weather
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


# -----------------------------
# Test
# -----------------------------
if __name__ == "__main__":
    print(predict())