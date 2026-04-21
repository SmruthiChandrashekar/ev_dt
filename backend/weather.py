import requests
from datetime import datetime


def get_weather_forecast(target_hour):
    url = (
        "https://api.open-meteo.com/v1/forecast?"
        "latitude=12.97&longitude=77.59"
        "&hourly=temperature_2m"
        "&forecast_days=1"
    )

    response = requests.get(url)
    data = response.json()

    # Get hourly data
    times = data["hourly"]["time"]
    temps = data["hourly"]["temperature_2m"]

    # Find closest hour match
    closest_index = None
    min_diff = 24

    for i, t in enumerate(times):
        hour = int(t.split("T")[1].split(":")[0])
        diff = abs(hour - target_hour)

        if diff < min_diff:
            min_diff = diff
            closest_index = i

    temp = temps[closest_index]

    return {
        "temp_min": temp - 2,
        "temp_max": temp + 2,
        "temp_mean": temp
    }