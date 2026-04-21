from supabase import create_client, Client
import pandas as pd
import os

# -----------------------------
# Supabase credentials
# -----------------------------
SUPABASE_URL = "https://jsxtwtcdxvjcjnildfwy.supabase.co"
SUPABASE_KEY = "sb_publishable_gXnupOpRdMbiLkEapHEd2A_JKR9xA7V"



supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


# -----------------------------
# Fetch recent data (for ML)
# -----------------------------
def get_recent_data(limit=50):
    """
    Fetch last N records (chronological)
    Used for LSTM + lag features
    """

    response = (
        supabase.table("energy_data")
        .select("*")
        .order("date", desc=True)
        .limit(limit)
        .execute()
    )

    data = response.data

    if not data:
        raise Exception("No data found in database")

    df = pd.DataFrame(data)

    # IMPORTANT: sort ascending for time series
    df = df.sort_values("date").reset_index(drop=True)

    return df


# -----------------------------
# Fetch data for specific slot (prev day same slot)
# -----------------------------
def get_prev_day_same_slot(slot):
    """
    Fetch last occurrence of same slot
    """

    response = (
        supabase.table("energy_data")
        .select("*")
        .eq("slot", slot)
        .order("date", desc=True)
        .limit(1)
        .execute()
    )

    data = response.data

    if not data:
        return None

    return data[0]


# -----------------------------
# Insert data into DB
# -----------------------------
def insert_prediction(data: dict):
    """
    Store data into DB (real or fallback)
    """

    response = supabase.table("energy_data").insert(data).execute()

    return response


# -----------------------------
# Fallback from dataset (NEW)
# -----------------------------
def get_fallback_for_slot(slot):
    """
    Get average values from dataset for a slot
    Used when user input is missing
    """

    df = pd.read_csv("data/fallback_dataset.csv")

    slot_data = df[df["slot"] == slot]

    if slot_data.empty:
        return None

    return {
        "kWhDelivered": slot_data["kWhDelivered"].mean(),
        "temp_min": slot_data["temp_min"].mean(),
        "temp_max": slot_data["temp_max"].mean(),
        "temp_mean": slot_data["temp_mean"].mean(),
        "is_weekend": 0,
        "is_real": False
    }