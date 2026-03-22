import React from 'react';
import { useData } from '../../context/DataContext';
import { Filter, X } from 'lucide-react';
import clsx from 'clsx';

export default function GlobalFilters() {
  const { filters, setFilters } = useData();

  const toggle = (key) => setFilters(f => ({ ...f, [key]: !f[key] }));
  const setNum = (key, val) => setFilters(f => ({ ...f, [key]: Number(val) }));

  const activeCount = [
    filters.machineIdleMin > 0,
    filters.operatorIdleMin > 0,
    filters.showUnattended,
    filters.showIdle,
  ].filter(Boolean).length;

  const resetAll = () => setFilters({
    machineIdleMin: 0, operatorIdleMin: 0,
    showUnattended: false, showIdle: false,
  });

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-1.5 text-xs text-sky-400 font-semibold">
        <Filter size={13} />
        FILTERS
        {activeCount > 0 && (
          <span className="bg-sky-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">{activeCount}</span>
        )}
      </div>

      {/* Machine Idle min */}
      <label className="flex items-center gap-1.5 text-xs text-slate-300">
        <span className="text-slate-500">Machine Idle &gt;</span>
        <input
          type="number" min={0} max={60}
          value={filters.machineIdleMin}
          onChange={e => setNum('machineIdleMin', e.target.value)}
          className="w-12 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-sky-300 text-center focus:outline-none focus:border-sky-500"
        />
        <span className="text-slate-500">min</span>
      </label>

      {/* Operator Idle min */}
      <label className="flex items-center gap-1.5 text-xs text-slate-300">
        <span className="text-slate-500">Op Idle &gt;</span>
        <input
          type="number" min={0} max={60}
          value={filters.operatorIdleMin}
          onChange={e => setNum('operatorIdleMin', e.target.value)}
          className="w-12 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-sky-300 text-center focus:outline-none focus:border-sky-500"
        />
        <span className="text-slate-500">min</span>
      </label>

      {/* Toggle filters */}
      {[
        { key: 'showUnattended', label: '⚠ Unattended' },
        { key: 'showIdle', label: '⏸ Idle Machines' },
      ].map(({ key, label }) => (
        <button
          key={key}
          onClick={() => toggle(key)}
          className={clsx(
            'text-xs px-2.5 py-1 rounded-lg border transition-all duration-200',
            filters[key]
              ? 'bg-orange-500/20 border-orange-500/40 text-orange-300'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
          )}
        >
          {label}
        </button>
      ))}

      {activeCount > 0 && (
        <button onClick={resetAll} className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-400 transition-colors">
          <X size={12} /> Clear
        </button>
      )}
    </div>
  );
}
