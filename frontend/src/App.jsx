import { useState, useEffect } from 'react';
import { fetchPrediction } from './api';
import Dashboard from './components/Dashboard';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadData = async () => {
    setLoading(true);
    const result = await fetchPrediction();
    setData(result);
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Ambient backgrounds */}
      <div className="ambient-orb" style={{ width: 600, height: 600, background: '#6366f1', top: '-20%', left: '-10%' }} />
      <div className="ambient-orb" style={{ width: 500, height: 500, background: '#a855f7', bottom: '-10%', right: '-5%' }} />

      <div className="container mx-auto px-6 py-12 relative z-10 max-w-7xl">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-fade-in-up">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-4">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Live Station Telemetry
            </div>
            <h1 className="text-5xl font-extrabold tracking-tighter leading-none mb-4">
              <span className="heading-gradient">EV Charging</span><br />
              <span className="text-white">Digital Twin</span>
            </h1>
            <p className="subtext max-w-md">
              AI-driven optimization for adaptive charging networks. Real-time predictive load forecasting and infrastructure management.
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {lastUpdated && (
              <div className="text-right">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Last Update Synchronized</p>
                <p className="text-xl font-mono font-bold text-white tabular-nums">
                  {lastUpdated.toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>
        </header>

        {/* Dash Content */}
        {loading && !data ? (
          <div className="glass-card p-24 text-center animate-fade-in flex flex-col items-center gap-6">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Initializing Neural Engine...</p>
          </div>
        ) : data ? (
          <Dashboard data={data} onRefresh={loadData} loading={loading} />
        ) : null}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-600">
          <p className="text-xs font-medium uppercase tracking-[0.2em]">
            Distributed Optimizer v3.1.0 • ACN-Sim Core
          </p>
          <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest">
            <span className="text-indigo-400/50">LSTM</span>
            <span className="text-purple-400/50">CatBoost</span>
            <span className="text-cyan-400/50">SimPy</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;

