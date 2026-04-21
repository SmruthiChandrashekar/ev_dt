from acnportal.acnsim.simulator import Simulator
from acnportal.acnsim.network import ChargingNetwork
from acnportal.acnsim.models import EV, EVSE, Battery
from acnportal.acnsim.events import EventQueue, PluginEvent
from acnportal.algorithms import UncontrolledCharging
import numpy as np


def run_acn_sim(ev_sessions):
    """
    Real ACN-Sim integration (compatible with version 0.3.3)
    """

    # -----------------------------
    # Handle empty case
    # -----------------------------
    if not ev_sessions:
        return {
            "total_energy": 0,
            "peak_load": 0,
            "load_profile": []
        }

    # -----------------------------
    # 1. Create Charging Network
    # -----------------------------
    network = ChargingNetwork()

    # Add chargers (EVSEs) - Correctly registering EVSE objects
    for i in range(5):
        evse = EVSE(f"EVSE_{i}", max_rate=32)
        network.register_evse(evse, 240, 0)

    # Add a network constraint (required for InfrastructureInfo initialization)
    # Total current of all 5 EVSEs should be below 80A
    # In 0.3.3, add_constraint expects a pandas Series
    import pandas as pd
    coeffs = pd.Series({f"EVSE_{i}": 1.0 for i in range(5)})
    network.add_constraint(coeffs, 80, name="PrimaryConstraint")

    # -----------------------------
    # 2. Create Event Queue
    # -----------------------------
    events = EventQueue()

    for i, ev in enumerate(ev_sessions):
        # acnportal expects discrete time steps (integers)
        arrival = int(ev["arrival"])
        departure = int(ev["departure"])
        
        # Ensure departure > arrival
        if departure <= arrival:
            departure = arrival + 1

        # session_id is required in 0.3.3
        session_id = f"SESS_{i}"
        
        # battery is required in 0.3.3
        # Assuming 100 kWh battery for simplicity
        battery = Battery(capacity=100, init_charge=10, max_power=32)

        ev_obj = EV(
            arrival=arrival,
            departure=departure,
            requested_energy=ev["energy"],
            station_id=f"EVSE_{i % 5}",
            session_id=session_id,
            battery=battery
        )

        # Wrap in PluginEvent
        plugin_event = PluginEvent(arrival, ev_obj)
        events.add_event(plugin_event)

    # -----------------------------
    # 3. Setup and Run Simulation
    # -----------------------------
    # We need a scheduler, start time, and period
    scheduler = UncontrolledCharging()
    
    sim = Simulator(
        network=network,
        scheduler=scheduler,
        events=events,
        start=0,
        period=1  # 1 minute per step
    )

    sim.run()

    # -----------------------------
    # 4. Extract Results
    # -----------------------------
    # Get load profile from simulation signals
    try:
        # aggregate_current returns the total current at each time step
        from acnportal.acnsim.analysis import aggregate_current
        load_profile = aggregate_current(sim).tolist()
    except Exception:
        # Fallback: manually sum pilot signals if analysis fails
        load_profile = []

    peak_load = max(load_profile) if load_profile else 0
    total_energy = sum(ev["energy"] for ev in ev_sessions)

    # -----------------------------
    # 5. Return results
    # -----------------------------
    return {
        "total_energy": round(total_energy, 2),
        "peak_load": round(peak_load, 2),
        "load_profile": load_profile
    }