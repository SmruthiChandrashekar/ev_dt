import numpy as np
import pandas as pd

from datetime import datetime


def build_features(df, hour, weather):
    """
    Convert raw DB data into model-ready features
    """

    # -----------------------------
    # 1. Time features
    # -----------------------------
    slot = hour // 4

    slot_sin = np.sin(2 * np.pi * slot / 6)
    slot_cos = np.cos(2 * np.pi * slot / 6)

    is_weekend = int(datetime.now().weekday() >= 5)
    # -----------------------------
    # 2. Lag features
    # -----------------------------
    prev_slot = df.iloc[-1]["kWhDelivered"]
    prev2 = df.iloc[-2]["kWhDelivered"]
    prev3 = df.iloc[-3]["kWhDelivered"]

    # same slot previous day
    prev_day_same = df[df["slot"] == slot].iloc[-1]["kWhDelivered"]

    # -----------------------------
    # 3. Rolling stats
    # -----------------------------
    rolling_mean_3 = df["kWhDelivered"].tail(3).mean()
    rolling_mean_6 = df["kWhDelivered"].tail(6).mean()
    rolling_std_6 = df["kWhDelivered"].tail(6).std()

    # -----------------------------
    # 4. Weather
    # -----------------------------
    temp_min = weather["temp_min"]
    temp_max = weather["temp_max"]
    temp_mean = weather["temp_mean"]

    # -----------------------------
    # 5. Return base features (no LSTM yet)
    # -----------------------------
    features = [
        slot,
        slot_sin,
        slot_cos,
        is_weekend,
        prev_slot,
        prev_day_same,
        prev2,
        prev3,
        rolling_mean_3,
        rolling_mean_6,
        rolling_std_6,
        temp_min,
        temp_max,
        temp_mean
    ]

    return np.array(features).reshape(1, -1)