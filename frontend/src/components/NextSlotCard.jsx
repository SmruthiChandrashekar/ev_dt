import { useState, useEffect, useMemo } from 'react';

/* ─── Helpers ─── */
function getSlotTimes(hour) {
  const currentSlot = Math.floor(hour / 4);
  const currentStart = currentSlot * 4;
  const currentEnd = ((currentSlot + 1) * 4) % 24;
  return {
    currentSlot,
    currentRange: `${String(currentStart).padStart(2, '0')}:00 – ${String(currentEnd).padStart(2, '0')}:00`,
    currentEnd,
  };
}

function getStatusConfig(status) {
  const s = (status || '').toUpperCase();
  if (s.includes('HIGH') || s.includes('CONGESTION'))
    return { label: 'HIGH LOAD', class: 'badge-high', dot: 'bg-red-400', barColor: 'from-red-500 to-orange-500' };
  if (s.includes('MODERATE'))
    return { label: 'MODERATE LOAD', class: 'badge-moderate', dot: 'bg-amber-400', barColor: 'from-amber-400 to-yellow-500' };
  return { label: 'NORMAL', class: 'badge-normal', dot: 'bg-emerald-400', barColor: 'from-emerald-400 to-cyan-400' };
}

/* ─── Countdown Hook ─── */
function useCountdown(targetHour) {
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    function calc() {
      const now = new Date();
      const target = new Date(now);
      target.setHours(targetHour, 0, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1);
      const diff = target - now;
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setRemaining(`${h}:${m}:${s}`);
    }
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetHour]);

  return remaining;
}

/* ─── Icons ─── */
const Icons = {
  bolt: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  car: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 17h.01M16 17h.01M3 11l1.5-5.25A2 2 0 016.42 4h11.16a2 2 0 011.92 1.75L21 11M3 11v6a1 1 0 001 1h1m16-7v6a1 1 0 01-1 1h-1M3 11h18" />
    </svg>
  ),
  clock: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  sun: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  thermometer: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19c-2.5-1.6-4-4.4-4-7.5C5 6.8 8.1 3 12 3s7 3.8 7 8.5c0 3.1-1.5 5.9-4 7.5" />
    </svg>
  ),
  queue: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  gauge: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  sparkles: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  refresh: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  arrowTrend: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 12l5-5 4 4 6-6 5 5" />
    </svg>
  ),
  chip: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════ */
/*  NextSlotCard                                       */
/* ═══════════════════════════════════════════════════ */
export default function NextSlotCard({ data, onRefresh, loading }) {
  const now = new Date();
  const hour = data?.hour ?? now.getHours();
  const { currentRange, currentEnd } = getSlotTimes(hour);
  const countdown = useCountdown(currentEnd);

  const sim = data?.simulation || {};
  const opt = data?.optimization || {};
  const weather = data?.forecast_weather || {};
  const simStatus = getStatusConfig(sim.status);
  const optStatus = getStatusConfig(opt.status);
  const utilization = Math.min(sim.utilization_percent || 0, 100);

  const control = data?.control || {
    pricing: { price_per_kwh: 0, status: 'NORMAL' },
    load_balancing: { action: 'Balanced load', recommended_fast: 0, recommended_slow: 0 },
    alerts: []
  };

  const utilizationColor = useMemo(() => {
    if (utilization >= 85) return 'from-red-500 to-orange-500';
    if (utilization >= 60) return 'from-amber-400 to-yellow-500';
    return 'from-emerald-400 to-cyan-400';
  }, [utilization]);

  return (
    <div className="glass animate-fade-in-up p-1 w-full" id="next-slot-card">
      {/* Inner glow wrapper */}
      <div className="relative overflow-hidden rounded-[2rem]">
        {/* Shimmer overlay */}
        <div className="absolute inset-0 animate-shimmer pointer-events-none rounded-[2rem]" />

        <div className="relative z-10 p-8 sm:p-10 space-y-10">

          {/* ─── SECTION 1: Current Slot + Countdown ─── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fade-in">
            {/* Current Slot */}
            <div className="glass-strong p-6 sm:p-8 rounded-2xl flex flex-col justify-center items-center sm:items-start min-h-[120px] shadow-sm relative overflow-hidden gap-4">
              <div className="absolute top-0 left-0 w-1.5 bg-indigo-500 h-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
              <div className="w-full flex items-center justify-between pl-2">
                <div>
                  <div className="flex items-center gap-2 mb-2 text-indigo-400">
                    <div className="w-6 h-6">{Icons.clock}</div>
                    <p className="text-sm uppercase tracking-widest font-bold text-slate-400">Current Slot</p>
                  </div>
                  <p className="text-3xl lg:text-4xl font-black text-white tracking-wide drop-shadow-md">{currentRange}</p>
                </div>
                <div className="flex flex-col items-end gap-3 hidden sm:flex">
                  <div className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider ${simStatus.class} flex items-center gap-2`}>
                    <span className={`w-2 h-2 rounded-full ${simStatus.dot} animate-pulse`} />
                    {simStatus.label}
                  </div>
                  <button onClick={onRefresh} disabled={loading} className="w-10 h-10 rounded-xl glass-strong flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500/30 transition-all duration-300 disabled:opacity-50">
                    <span className={loading ? 'animate-spin' : ''}>{Icons.refresh}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Countdown */}
            <div className="glass-strong p-6 sm:p-8 rounded-2xl flex flex-col justify-center items-center sm:items-end min-h-[120px] shadow-sm gap-2">
              <div className="flex items-center gap-2 text-slate-400">
                <span className="text-indigo-400 w-5 h-5">{Icons.clock}</span>
                <span className="text-sm font-bold uppercase tracking-widest">Time Remaining</span>
              </div>
              <span className="font-mono text-5xl lg:text-6xl font-black text-white tracking-wider drop-shadow-lg">{countdown}</span>
            </div>
          </div>

          {/* ─── HERO SECTION: Prediction + Weather + Simulation ─── */}
          <div className="glass-strong p-8 sm:p-10 lg:p-12 rounded-[2.5rem] shadow-2xl animate-fade-in-up delay-200 border border-indigo-500/30 relative overflow-hidden flex flex-col gap-8">
            {/* Background ambient glow inside the hero card */}
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.25)]">
                  <span className="w-7 h-7">{Icons.arrowTrend}</span>
                </div>
                <div>
                  <h2 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-widest drop-shadow-sm">Next Slot Prediction</h2>
                  <p className="text-base lg:text-lg text-violet-300 font-bold tracking-wide mt-1">{data?.slot_range || '—'}</p>
                </div>
              </div>

              {/* Top Row: Prediction Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {/* Demand */}
                <div className="bg-slate-900/50 border border-slate-700/50 p-6 lg:p-8 rounded-3xl hover-lift shadow-inner flex flex-col justify-center min-h-[140px] gap-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative z-10 flex items-center gap-3 mb-1">
                    <span className="text-amber-400 w-6 h-6">{Icons.bolt}</span>
                    <span className="text-base lg:text-lg text-slate-400 font-bold uppercase tracking-widest">Predicted Demand</span>
                  </div>
                  <p className="relative z-10 text-6xl lg:text-7xl font-black text-white animate-count-up tracking-tighter drop-shadow-lg text-left">
                    {data?.demand_kwh ?? '—'}
                    <span className="text-2xl lg:text-3xl font-bold text-slate-400 ml-2">kWh</span>
                  </p>
                </div>

                {/* Vehicles */}
                <div className="bg-slate-900/50 border border-slate-700/50 p-6 lg:p-8 rounded-3xl hover-lift shadow-inner flex flex-col justify-center min-h-[140px] gap-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative z-10 flex items-center gap-3 mb-1">
                    <span className="text-cyan-400 w-6 h-6">{Icons.car}</span>
                    <span className="text-base lg:text-lg text-slate-400 font-bold uppercase tracking-widest">Est. Vehicles</span>
                  </div>
                  <p className="relative z-10 text-6xl lg:text-7xl font-black text-white animate-count-up delay-100 tracking-tighter drop-shadow-lg text-left">
                    {data?.vehicles ?? '—'}
                    <span className="text-2xl lg:text-3xl font-bold text-slate-400 ml-2">EVs</span>
                  </p>
                </div>
              </div>

              {/* Middle Row: Weather Pill */}
              <div className="flex justify-center w-full mt-5 mb-4">
                <div className="glass-accent px-6 py-2.5 rounded-full flex flex-row items-center gap-5 opacity-90 border border-slate-700/40 shadow-sm w-fit">
                  <div className="flex items-center gap-2 border-r border-slate-700/50 pr-4">
                    <span className="text-amber-400/90 w-4 h-4">{Icons.sun}</span>
                    <span className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Weather</span>
                  </div>
                  <div className="flex items-center gap-5">
                    {[
                      { label: 'Min', value: weather.temp_min, color: 'text-blue-400/90' },
                      { label: 'Avg', value: weather.temp_mean, color: 'text-amber-400/90' },
                      { label: 'Max', value: weather.temp_max, color: 'text-red-400/90' },
                    ].map((item, i) => (
                      <div key={item.label} className="flex items-baseline gap-1.5" style={{ animationDelay: `${0.35 + i * 0.08}s` }}>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{item.label}</span>
                        <span className={`text-sm font-black ${item.color}`}>
                          {item.value != null ? `${Math.round(item.value)}°C` : '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Simulation Metrics */}
              <div className="mt-5 pt-5 border-t border-slate-700/30">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-indigo-400 w-5 h-5">{Icons.chip}</span>
                  <span className="text-sm lg:text-base text-slate-400 font-bold uppercase tracking-widest">Simulation Results</span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
                  {/* Wait */}
                  <div className="bg-slate-900/40 border border-slate-700/40 p-6 lg:p-8 rounded-2xl hover-lift shadow-sm flex flex-col justify-center min-h-[140px] gap-2">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-indigo-400 w-4 h-4">{Icons.clock}</span>
                      <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">Wait Time</span>
                    </div>
                    <p className="text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                      {sim.avg_wait_time != null ? sim.avg_wait_time : '—'}
                      <span className="text-xl text-slate-400 ml-2 font-bold">min</span>
                    </p>
                  </div>

                  {/* Queue */}
                  <div className="bg-slate-900/40 border border-slate-700/40 p-6 lg:p-8 rounded-2xl hover-lift shadow-sm flex flex-col justify-center min-h-[140px] gap-2">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-violet-400 w-4 h-4">{Icons.queue}</span>
                      <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">Queue Length</span>
                    </div>
                    <p className="text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                      {sim.avg_queue_length != null ? sim.avg_queue_length : '—'}
                    </p>
                  </div>

                  {/* Utilization */}
                  <div className="bg-slate-900/40 border border-slate-700/40 p-6 lg:p-8 rounded-2xl hover-lift shadow-sm flex flex-col justify-center min-h-[140px] gap-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-3">
                        <span className="text-cyan-400 w-4 h-4">{Icons.gauge}</span>
                        <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">Utilization</span>
                      </div>
                      <p className="text-2xl lg:text-3xl font-black text-white drop-shadow-sm">
                        {sim.utilization_percent != null ? `${Math.round(utilization)}%` : '—'}
                      </p>
                    </div>
                    <div className="progress-bar-track h-3 lg:h-4 bg-slate-800/80 rounded-full mt-1 overflow-hidden shadow-inner flex items-center p-0.5">
                      <div
                        className={`progress-bar-fill h-full rounded-full bg-gradient-to-r shadow-md ${utilizationColor}`}
                        style={{ width: `${utilization}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ─── SECTION 5: Optimization Layer ─── */}
          <div className="animate-fade-in-up delay-500 mt-12">
            <div className={`glass-accent p-8 sm:p-12 rounded-[2rem] relative overflow-hidden transition-all duration-500 shadow-xl ${control.load_balancing.action.includes('Shift') ? 'border-orange-500/40 shadow-orange-500/10' : ''}`}>
              {/* Subtle glows */}
              <div className="absolute -top-16 -right-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              {control.pricing.status === 'SURGE' && <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-red-500/10 rounded-full blur-3xl animate-pulse pointer-events-none" />}
              
              <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <span className="text-violet-400 w-8 h-8">{Icons.sparkles}</span>
                    <span className="text-lg lg:text-xl font-black text-violet-300 uppercase tracking-widest drop-shadow-sm">Optimization Layer</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* Dynamic Pricing */}
                  <div className={`glass-strong p-8 rounded-3xl relative overflow-hidden group hover-lift shadow-md min-h-[200px] flex flex-col justify-center gap-4 ${control.pricing.status === 'SURGE' ? 'animate-pulse-surge border-red-500/50' : ''}`}>
                    <div className="flex justify-between items-start">
                      <p className="text-sm text-slate-400 uppercase tracking-widest font-bold text-left">Pricing Strategy</p>
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-sm ${
                        control.pricing.status === 'SURGE' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        control.pricing.status === 'DISCOUNT' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                      }`}>
                        {control.pricing.status || 'NORMAL'}
                      </span>
                    </div>
                    <div>
                      <span className="text-7xl font-black text-white drop-shadow-xl">₹{control.pricing.price_per_kwh || 0}</span>
                      <span className="text-2xl font-bold text-slate-400 ml-3 align-baseline">/kWh</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-400">
                      {control.pricing.status === 'SURGE' ? 'Peak pricing active to balance grid' : control.pricing.status === 'DISCOUNT' ? 'Off-peak discount to encourage charging' : 'Optimal grid pricing active'}
                    </p>
                  </div>

                  {/* Load Balancing */}
                  <div className={`glass-strong p-8 rounded-3xl hover-lift shadow-md min-h-[200px] flex flex-col justify-center gap-4 ${control.load_balancing.action.includes('Shift') ? 'bg-orange-500/10 border-orange-500/40' : ''}`}>
                    <p className="text-sm text-slate-400 uppercase tracking-widest font-bold text-left">Load Balancing Action</p>
                    <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                      <span className="text-3xl lg:text-4xl font-black text-white leading-tight drop-shadow-md">{control.load_balancing.action || 'Balanced load distribution'}</span>
                      {control.load_balancing.action.includes('Shift') && <span className="text-orange-400 animate-pulse w-10 h-10">{Icons.arrowTrend}</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-6 text-sm font-bold text-slate-300 uppercase tracking-wider mt-2">
                      <span className="flex items-center gap-3 bg-slate-900/50 px-5 py-2.5 rounded-xl"><div className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.6)]" /> Fast Slots: {control.load_balancing.recommended_fast || 0}</span>
                      <span className="flex items-center gap-3 bg-slate-900/50 px-5 py-2.5 rounded-xl"><div className="w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]" /> Slow Slots: {control.load_balancing.recommended_slow || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Alert System */}
                <div className="pt-4">
                  {!control.alerts || control.alerts.length === 0 ? (
                    <div className="glass-strong p-5 rounded-2xl flex items-center gap-4 shadow-sm border border-emerald-500/20 bg-emerald-500/5">
                      <div className="w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                      <span className="text-base font-semibold text-emerald-400 tracking-wide">All systems operating normally</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {control.alerts.map((alert, idx) => {
                        const isCritical = alert.toUpperCase().includes('CRITICAL');
                        const isHigh = alert.toUpperCase().includes('HIGH');
                        const colorClass = isCritical ? 'bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.15)]' : isHigh ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 shadow-sm' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-sm';
                        return (
                          <div key={idx} className={`p-5 rounded-2xl border flex items-center gap-4 ${colorClass} ${isCritical ? 'animate-pulse' : ''}`}>
                            {isCritical && <span className="text-red-500 w-6 h-6">{Icons.bolt}</span>}
                            <span className="text-base font-bold leading-relaxed tracking-wide">{alert}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
