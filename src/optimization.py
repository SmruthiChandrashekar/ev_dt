from src.simulation import run_simulation
from src.acn_simulator import run_acn_sim   # ⭐ NEW


def optimize_chargers(vehicles):
    best_config = None
    best_score = float("inf")   # ⭐ CHANGED (not just wait)

    # Try combinations
    for fast in range(1, 5):   # 1 to 4 fast chargers
        for slow in range(1, 5):  # 1 to 4 slow chargers

            sim = run_simulation(
                vehicles,
                fast_chargers=fast,
                slow_chargers=slow
            )

            avg_wait = sim["avg_wait_time"]

            # ⭐ NEW: Run ACN layer
            acn = run_acn_sim(sim["ev_sessions"])

            # ⭐ NEW: Combined score (wait + energy)
            score = avg_wait + (acn["peak_load"] * 0.1)

            if score < best_score:
                best_score = score

                best_config = {
                    "fast_chargers": fast,
                    "slow_chargers": slow,
                    "avg_wait_time": avg_wait,
                    "peak_load": acn["peak_load"],
                    "total_energy": acn["total_energy"],
                    "load_profile": acn["load_profile"], # ✅ ADDED
                    "status": sim["status"]
                }

    return best_config