import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong p-4 border border-white/10 rounded-xl shadow-2xl">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Time Index {label}</p>
        <p className="text-xl font-black text-indigo-400">{payload[0].value.toFixed(1)} <span className="text-sm font-bold text-slate-500">kW</span></p>
      </div>
    );
  }
  return null;
};

const PerformanceChart = ({ profile }) => {
  const data = (profile || []).map((val, i) => ({
    time: i,
    load: val,
  }));

  return (
    <div className="glass-card p-8 min-h-[450px] w-full mt-8 overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Load Profile</h3>
          <p className="text-sm text-slate-400 font-medium">Real-time simulation current (kW)</p>
        </div>
      </div>
      
      <div className="h-[320px] w-full overflow-hidden" style={{ minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%" debounce={1}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis 
              dataKey="time" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              minTickGap={30}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              unit=" kW"
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(99, 102, 241, 0.2)', strokeWidth: 2 }} />
            <Area
              type="monotone"
              dataKey="load"
              stroke="#6366f1"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorLoad)"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PerformanceChart;
