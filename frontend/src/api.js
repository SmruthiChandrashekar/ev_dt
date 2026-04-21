import axios from 'axios';

const MOCK_DATA = {
  status: "success",
  hour: new Date().getHours(),
  predicted_slot: Math.floor(((new Date().getHours() / 4) + 1) % 6),
  slot_range: (() => {
    const nextSlot = Math.floor(((new Date().getHours() / 4) + 1) % 6);
    const start = nextSlot * 4;
    const end = ((nextSlot + 1) * 4) % 24;
    return `${String(start).padStart(2, '0')}:00 - ${String(end).padStart(2, '0')}:00`;
  })(),
  demand_kwh: 18.5,
  vehicles: 3,
  vehicles_note: "vehicles estimated assuming ~7 kWh per vehicle",
  simulation: {
    vehicles: 3,
    fast_chargers: 2,
    slow_chargers: 3,
    avg_wait_time: 5.8,
    max_wait_time: 12.4,
    avg_queue_length: 2.6,
    utilization_percent: 78.3,
    status: "MODERATE LOAD"
  },
  optimization: {
    fast_chargers: 3,
    slow_chargers: 2,
    avg_wait_time: 2.1,
    status: "NORMAL",
    load_profile: [5, 6, 8, 12, 10, 15, 22, 28, 35, 42, 38, 30, 25, 22, 18, 20, 24, 30, 38, 45, 50, 48, 40, 35, 28, 20, 15, 10, 8, 6]
  },
  control: {
    pricing: {
      price_per_kwh: 12.5,
      status: "SURGE"
    },
    load_balancing: {
      action: "Shift load to slow chargers",
      recommended_fast: 2,
      recommended_slow: 4
    },
    alerts: ["CRITICAL: Grid load peaking soon", "High wait times expected at 5PM"]
  },
  forecast_weather: {
    temp_min: 24,
    temp_max: 30,
    temp_mean: 27
  }
};

export async function fetchPrediction() {
  try {
    const response = await axios.get('/predict', { timeout: 10000 });
    return response.data;
  } catch (error) {
    console.warn('Backend unavailable, using mock data:', error.message);
    return MOCK_DATA;
  }
}

export async function submitRealData(kWhDelivered) {
  try {
    const response = await axios.post('/add-real-data', { kWhDelivered });
    return response.data;
  } catch (error) {
    console.error('Failed to submit real data:', error.message);
    throw error;
  }
}
