from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime

from backend.db import insert_prediction
from backend.weather import get_weather_forecast

from src.ml.predict import predict
from src.optimization import optimize_chargers   # ⭐ NEW

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class RealData(BaseModel):
    kWhDelivered: float


# 🔥 UPDATED PREDICT ENDPOINT
@app.get("/predict")
def predict_endpoint():
    result = predict()
    # print("MODEL OUTPUT:", result) # Optional: comment out if too verbose

    # 🔹 Add predicted_kwh as an alias to satisfy your requirement
    # while keeping demand_kwh for the existing UI
    result["predicted_kwh"] = result.get("demand_kwh", 0)

    # 🔹 Return the FULL result so UI components (Simulation, Weather, Control) work
    return result


@app.get("/weather")
def weather_endpoint():
    hour = datetime.now().hour
    return get_weather_forecast(hour)


@app.post("/add-real-data")
def add_real_data(data: RealData):
    now = datetime.now()

    weather = get_weather_forecast(now.hour)

    current_slot = now.hour // 4
    prev_slot = (current_slot - 1) % 6

    record = {
        "date": now.date().isoformat(),
        "slot": prev_slot,
        "kWhDelivered": data.kWhDelivered,
        "is_weekend": int(now.weekday() >= 5),
        "temp_min": weather["temp_min"],
        "temp_max": weather["temp_max"],
        "temp_mean": weather["temp_mean"],
        "is_real": True
    }

    insert_prediction(record)

    return {
        "status": "real data added",
        "data": record
    }