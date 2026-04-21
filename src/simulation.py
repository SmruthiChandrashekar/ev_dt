import simpy
import random
random.seed(42)

# 🚗 ENTITY: Vehicle
class Vehicle:
    def __init__(self, id, arrival_time):
        self.id = id
        self.arrival_time = arrival_time


# ⚡ SYSTEM: Charging Station
class ChargingStation:
    def __init__(self, env, fast_chargers=2, slow_chargers=3):
        self.env = env

        # Charger types
        self.fast = simpy.Resource(env, capacity=fast_chargers)
        self.slow = simpy.Resource(env, capacity=slow_chargers)

        # Metrics
        self.wait_times = []
        self.queue_lengths = []
        self.busy_time = 0

        # ⭐ NEW: Store EV sessions for ACN-Sim
        self.ev_sessions = []

    def process_vehicle(self, vehicle):
        arrival_time = self.env.now

        # Decide charger type (50-50 split)
        if random.random() < 0.5:
            charger = self.fast
            charge_time = random.randint(3, 7)   # fast charger
        else:
            charger = self.slow
            charge_time = random.randint(10, 20) # slow charger

        # Track queue length
        self.queue_lengths.append(len(charger.queue))

        with charger.request() as req:
            yield req

            start_time = self.env.now
            wait_time = start_time - arrival_time
            self.wait_times.append(wait_time)

            self.busy_time += charge_time

            # ⭐ NEW: Assign realistic energy (kWh)
            energy = random.uniform(10, 25)

            departure_time = start_time + charge_time

            # ⭐ NEW: Store EV session
            self.ev_sessions.append({
                "arrival": arrival_time,
                "departure": departure_time,
                "energy": energy
            })

            # Charging process
            yield self.env.timeout(charge_time)


# 🔥 DIGITAL TWIN SIMULATION
def run_simulation(vehicles, fast_chargers=2, slow_chargers=3):
    env = simpy.Environment()

    station = ChargingStation(env, fast_chargers, slow_chargers)

    def vehicle_arrivals(env, station, total_vehicles):
        for i in range(total_vehicles):
            v = Vehicle(i, env.now)
            env.process(station.process_vehicle(v))

            # Inter-arrival time
            yield env.timeout(random.randint(1, 3))

    # Start simulation
    env.process(vehicle_arrivals(env, station, vehicles))
    env.run()

    # -----------------------------
    # Metrics
    # -----------------------------
    avg_wait = sum(station.wait_times) / len(station.wait_times) if station.wait_times else 0
    max_wait = max(station.wait_times) if station.wait_times else 0
    avg_queue = sum(station.queue_lengths) / len(station.queue_lengths) if station.queue_lengths else 0

    total_time = env.now if env.now > 0 else 1
    total_chargers = fast_chargers + slow_chargers

    utilization = (station.busy_time / (total_chargers * total_time)) * 100

    # -----------------------------
    # System status
    # -----------------------------
    if avg_wait > 10:
        status = "HIGH CONGESTION"
    elif avg_wait > 5:
        status = "MODERATE LOAD"
    else:
        status = "NORMAL"

    return {
        "vehicles": vehicles,
        "fast_chargers": fast_chargers,
        "slow_chargers": slow_chargers,
        "avg_wait_time": round(avg_wait, 2),
        "max_wait_time": round(max_wait, 2),
        "avg_queue_length": round(avg_queue, 2),
        "utilization_percent": round(utilization, 2),
        "status": status,

        # ⭐ NEW OUTPUT (VERY IMPORTANT)
        "ev_sessions": station.ev_sessions
    }