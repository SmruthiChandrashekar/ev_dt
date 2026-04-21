import React, { useState, useEffect } from 'react';
import { Zap, Car, Clock, Battery, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import MetricCard from './MetricCard';
import PerformanceChart from './PerformanceChart';

const getSlotTimes = (hour) => {
  const currentSlot = Math.floor(hour / 4);
  const currentStart = currentSlot * 4;
  const currentEnd = ((currentSlot + 1) * 4) % 24;
  return {
    currentRange: `${String(currentStart).padStart(2, '0')}:00 – ${String(currentEnd).padStart(2, '0')}:00`,
    currentEnd,
  };
};

const useCountdown = (targetHour) => {
  const [remaining, setRemaining] = useState('');
  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(targetHour, 0, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1);
      const diff = target - now;
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setRemaining(`${h}:${m}:${s}`);
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetHour]);
  return remaining;
};

const Dashboard = ({ data, onRefresh, loading }) => {
  if (!data) return null;

  const opt = data.optimization || {};
  const loadProfile = opt.load_profile || [];
  
  // Status config
  const getStatusInfo = (status) => {
    const s = (status || '').toUpperCase();
    if (s.includes('HIGH')) return { color: 'red', icon: AlertTriangle, text: 'Critical Load', border: 'border-red-500/20', bg: 'bg-red-500/5', textClass: 'text-red-400' };
    if (s.includes('MODERATE')) return { color: 'amber', icon: Activity, text: 'Heavy Load', border: 'border-amber-500/20', bg: 'bg-amber-500/5', textClass: 'text-amber-400' };
    return { color: 'emerald', icon: ShieldCheck, text: 'Optimal', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', textClass: 'text-emerald-400' };
  };

  const statusInfo = getStatusInfo(opt.status);
  
  const currentHour = data?.hour ?? new Date().getHours();
  const { currentRange, currentEnd } = getSlotTimes(currentHour);
  const countdown = useCountdown(currentEnd);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Time-Slot Awareness Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 flex items-center justify-between border-indigo-500/20 bg-indigo-500/5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 bg-indigo-500 h-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Current Intelligence Slot</p>
              <h3 className="text-2xl font-black text-white tracking-tight">{currentRange}</h3>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col items-center md:items-end justify-center gap-1 border-white/5">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Time to Next Optimization</p>
          <span className="text-4xl font-mono font-black text-white tracking-widest drop-shadow-glow">
            {countdown}
          </span>
        </div>
      </div>

      {/* Error State Banner */}
      {data.status === 'error' && (
        <div className="p-4 bg-red-500/20 border border-red-500/40 rounded-xl text-red-400 font-bold flex items-center gap-3">
          <AlertTriangle size={20} />
          <span>Backend Error: {data.message}</span>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <MetricCard 
          title="Next Slot Demand" 
          value={data.demand_kwh || 0} 
          unit="kWh" 
          icon={Activity} 
          color="indigo" 
        />
        <MetricCard 
          title="Next Peak Load" 
          value={opt.peak_load || 0} 
          unit="kW" 
          icon={Zap} 
          color="amber" 
          trend={Math.floor(Math.random() * 5) + 1}
        />
        <MetricCard 
          title="Est. Vehicles" 
          value={data.vehicles || 0} 
          unit="EVs" 
          icon={Car} 
          color="cyan" 
        />
        <MetricCard 
          title="Avg Wait Time" 
          value={opt.avg_wait_time || 0} 
          unit="min" 
          icon={Clock} 
          color="violet" 
        />
        
        {/* Status Card */}
        <div className={`glass-card p-6 flex flex-col items-center justify-center gap-2 ${statusInfo.border} ${statusInfo.bg}`}>
          <statusInfo.icon className={`${statusInfo.textClass} mb-1`} size={32} />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">System Status</p>
          <h4 className={`text-xl font-black ${statusInfo.textClass}`}>{statusInfo.text}</h4>
        </div>
      </div>

      {/* Main Graph Card */}
      <PerformanceChart profile={loadProfile} />

      {/* Control Actions / Secondary Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="glass-card p-8 bg-gradient-to-br from-white/5 to-transparent">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="text-indigo-400" size={20} />
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Optimizer Strategy</h3>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-slate-400 font-medium">Recommended Fast Slots</span>
              <span className="text-2xl font-black text-white">{opt.fast_chargers || 0}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-slate-400 font-medium">Recommended Slow Slots</span>
              <span className="text-2xl font-black text-white">{opt.slow_chargers || 0}</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-8 flex flex-col justify-center items-center text-center gap-4 border-white/5 bg-indigo-500/5">
          <Activity className="text-indigo-400 animate-pulse" size={40} />
          <h3 className="text-xl font-bold text-white uppercase tracking-widest leading-relaxed">
            Real-time Digital Twin <br />
            <span className="text-slate-500 text-sm font-medium">Optimization Engine Active</span>
          </h3>
          <button 
            onClick={onRefresh} 
            disabled={loading}
            className="mt-2 px-8 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
          >
            {loading ? 'Processing...' : 'Sync Station Data'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
