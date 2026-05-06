# EV Charging Digital Twin

An AI-driven optimization system for adaptive charging networks, featuring real-time predictive load forecasting and infrastructure management.

## System Architecture

The project consists of three main components:

1. **Frontend (React + Vite + Tailwind CSS)**: A real-time telemetry dashboard to monitor the EV charging station status.
2. **Backend (FastAPI)**: RESTful API bridging the frontend dashboard, database, and machine learning models.
3. **Core Engine (Python)**:
   - **Machine Learning**: Predictive load forecasting using LSTM and CatBoost models (`src/ml`).
   - **Simulation**: Digital Twin simulation using `SimPy` and `ACN-Sim` to model charging behavior and queues (`src/simulation.py`, `src/acn_simulator.py`).
   - **Optimization**: Charging load distribution and allocation (`src/optimization.py`).

## Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS, Recharts
- **Backend**: FastAPI, SQLite
- **Machine Learning**: PyTorch (LSTM), CatBoost, Pandas, Scikit-learn
- **Simulation/Optimization**: SimPy, ACN-Sim

## Repository Structure

```text
digitwinie/
├── backend/
│   ├── main.py          # FastAPI application entry point
│   ├── db.py            # Database operations
│   ├── weather.py       # Weather data integration
│   ├── scheduler.py     # Background tasks
│   └── seed_db.py       # DB initialization script
├── frontend/
│   ├── src/             # React application source
│   │   ├── components/  # Reusable UI components
│   │   ├── api.js       # API integration
│   │   └── App.jsx      # Main application component
│   └── package.json     # Node dependencies
├── src/
│   ├── ml/              # Machine learning models and prediction logic
│   ├── recommendation/  # AI-based recommendation engine
│   ├── simulation.py    # SimPy based charging station simulation
│   ├── acn_simulator.py # ACN-Sim based charging simulation
│   └── optimization.py  # Charging optimization logic
├── models/              # Serialized ML models
├── data/                # Datasets used for training/simulation
└── requirements.txt     # Python backend and core dependencies
```

## Running the Application

### Backend & Core
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Initialize and seed the database:
   ```bash
   python -m backend.seed_db
   ```
3. Run the FastAPI development server:
   ```bash
   uvicorn backend.main:app --reload
   ```

### Frontend
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```

## Features
- **Predictive Analytics**: Forecast upcoming energy demand based on historical usage and weather patterns.
- **Real-Time Telemetry**: Monitor station wait times, queue lengths, and charger utilization.
- **Congestion Simulation**: Simulates the system load based on random vehicle arrival models using SimPy.
- **Adaptive Optimization**: Recommends charging schedules to optimize resource usage and reduce grid strain.
