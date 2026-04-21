import React from 'react';

const COLOR_MAP = {
  indigo: { text: 'text-indigo-400', border: 'border-indigo-500/20', bg: 'bg-indigo-500', iconBg: 'bg-indigo-500/10' },
  cyan: { text: 'text-cyan-400', border: 'border-cyan-500/20', bg: 'bg-cyan-500', iconBg: 'bg-cyan-500/10' },
  violet: { text: 'text-violet-400', border: 'border-violet-500/20', bg: 'bg-violet-500', iconBg: 'bg-violet-500/10' },
  emerald: { text: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500', iconBg: 'bg-emerald-500/10' },
  red: { text: 'text-red-400', border: 'border-red-500/20', bg: 'bg-red-500', iconBg: 'bg-red-500/10' },
  amber: { text: 'text-amber-400', border: 'border-amber-500/20', bg: 'bg-amber-500', iconBg: 'bg-amber-500/10' },
};

const MetricCard = ({ title, value, unit, icon: Icon, color, trend }) => {
  const theme = COLOR_MAP[color] || COLOR_MAP.indigo;

  return (
    <div className={`glass-card p-6 flex flex-col gap-4 relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300 ${theme.border}`}>
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full blur-3xl opacity-20 ${theme.bg} group-hover:opacity-30 transition-opacity`} />
      
      <div className="flex items-center justify-between relative z-10">
        <div className={`p-3 rounded-xl border border-white/10 ${theme.text} ${theme.iconBg} shadow-lg`}>
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`px-2 py-1 rounded-lg text-xs font-bold ${trend > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>

      <div className="relative z-10">
        <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-3xl font-bold tracking-tight text-white">{value}</h3>
          <span className="text-lg font-medium text-slate-500">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
