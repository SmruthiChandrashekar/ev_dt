def generate_control_actions(demand, vehicles, sim_result, best_config):
    
    # simulation returns utilization_percent from 0 to 100
    load = sim_result.get("utilization_percent", 50.0) / 100.0
    avg_wait = sim_result.get("avg_wait_time", 0)

    # -----------------------
    # 💰 Dynamic Pricing
    # -----------------------
    base_price = 12  # ₹ per kWh

    if load > 0.8:
        price = base_price * 1.5
        pricing_status = "SURGE"
    elif load < 0.3:
        price = base_price * 0.8
        pricing_status = "DISCOUNT"
    else:
        price = base_price
        pricing_status = "NORMAL"

    pricing = {
        "price_per_kwh": round(price, 2),
        "status": pricing_status
    }

    # -----------------------
    # ⚖️ Load Balancing
    # -----------------------
    if load > 0.85:
        load_action = "Shift vehicles to nearby stations"
    elif load < 0.3:
        load_action = "Attract vehicles (low utilization)"
    else:
        load_action = "Balanced"

    load_balancing = {
        "action": load_action,
        "recommended_fast": best_config["fast_chargers"],
        "recommended_slow": best_config["slow_chargers"]
    }

    # -----------------------
    # 🚨 Alerts
    # -----------------------
    alerts = []

    if load > 0.9:
        alerts.append("CRITICAL: Station overload")

    if avg_wait > 20:
        alerts.append("High waiting time")

    if not alerts:
        alerts.append("All systems normal")

    # -----------------------
    return {
        "pricing": pricing,
        "load_balancing": load_balancing,
        "alerts": alerts
    }