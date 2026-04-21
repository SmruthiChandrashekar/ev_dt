import time
from datetime import datetime
from src.ml.predict import predict

last_run_slot = None

print("🚀 Scheduler started...")

while True:
    now = datetime.now()
    hour = now.hour
    slot = hour // 4

    # Run only once per slot
    if slot != last_run_slot:
        print(f"\n⏰ Running prediction for slot {slot} at {now}")

        result = predict()
        print("📊 Result:", result)

        last_run_slot = slot

    time.sleep(60)  # check every minute