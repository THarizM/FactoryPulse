import React from 'react';
import clsx from 'clsx';

// Status badge component
export function StatusBadge({ status }) {
  const isRunning = status === 'Running';
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full',
      isRunning
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
    )}>
      <span className={clsx(
        'w-1.5 h-1.5 rounded-full',
        isRunning ? 'bg-emerald-400 animate-pulse-dot' : 'bg-slate-400'
      )} />
      {status || 'Unknown'}
    </span>
  );
}

// Sensor bar component
export function SensorBar({ label, value, min, max, unit = '' }) {
  const safeMin = min ?? 0;
  const safeMax = max ?? 100;
  const pct = Math.min(Math.max(((value - safeMin) / (safeMax - safeMin)) * 100, 0), 100);
  const outOfRange = value < safeMin || value > safeMax;
  const isHigh = value > safeMax * 0.7;

  // Color gradient: low=blue, high=red
  const getColor = () => {
    if (outOfRange) return '#ef4444';
    const t = pct / 100;
    const r = Math.round(59 + t * (239 - 59));
    const g = Math.round(130 - t * 130);
    const b = Math.round(246 - t * 246);
    return `rgb(${r},${g},${b})`;
  };

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-slate-400 w-12 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-500', outOfRange && 'animate-blink-bar')}
          style={{ width: `${pct}%`, backgroundColor: getColor() }}
        />
      </div>
      <span className={clsx('w-14 text-right', outOfRange ? 'text-red-400 font-bold' : 'text-slate-300')}>
        {value}{unit}
      </span>
    </div>
  );
}

// Critic level indicator
export function CriticBadge({ level }) {
  const colors = {
    5: 'bg-red-500/20 text-red-400 border-red-500/40',
    4: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
    3: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
    2: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    1: 'bg-slate-500/20 text-slate-400 border-slate-500/40',
  };
  return (
    <span className={clsx('text-xs font-bold px-2 py-0.5 rounded border', colors[level] || colors[1])}>
      L{level}
    </span>
  );
}

// Metric card
export function MetricCard({ icon, label, value, color = 'text-sky-400', sub }) {
  return (
    <div className="glass rounded-xl p-4 flex items-center gap-3 hover:scale-[1.02] transition-transform duration-200">
      <div className={clsx('text-2xl', color)}>{icon}</div>
      <div>
        <p className="text-slate-400 text-xs">{label}</p>
        <p className={clsx('font-bold text-lg', color)}>{value}</p>
        {sub && <p className="text-slate-500 text-xs">{sub}</p>}
      </div>
    </div>
  );
}

// Section title
export function SectionTitle({ children, icon }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      {icon && <span className="text-sky-400">{icon}</span>}
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">{children}</h3>
    </div>
  );
}

// Empty state
export function EmptyState({ message = 'No data available' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
      <span className="text-4xl mb-2">📭</span>
      <p className="text-sm">{message}</p>
    </div>
  );
}

// Progress bar for utilization
export function UtilizationBar({ value, label }) {
  const pct = Math.min(Math.max(value * 100, 0), 100);
  const color = pct >= 75 ? '#22c55e' : pct >= 50 ? '#84cc16' : pct >= 25 ? '#eab308' : '#f97316';
  return (
    <div>
      {label && <div className="flex justify-between text-xs text-slate-400 mb-1">
        <span>{label}</span>
        <span style={{ color }}>{pct.toFixed(0)}%</span>
      </div>}
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
