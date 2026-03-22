import React, { useState } from 'react';
import clsx from 'clsx';
import { Settings, AlertTriangle, PauseCircle, Zap } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge, SensorBar, CriticBadge } from '../ui/SharedComponents';

function MachineCard({ machine, selected, onClick }) {
  const { getPriorityScore } = useData();
  const isUnattended = (machine['NHs RSSI'] || 0) > (machine['RSSI Limit'] || 5);
  const isRunning = machine['Status'] === 'Running';
  const criticLevel = machine['Critic Level'] || 1;
  const score = getPriorityScore(machine);

  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-xl p-3 cursor-pointer transition-all duration-300 animate-fade-in border',
        selected
          ? 'bg-sky-500/10 border-sky-500/50 shadow-lg shadow-sky-500/10'
          : 'glass border-transparent hover:border-slate-400',
        isUnattended && criticLevel >= 4 && !selected && 'animate-blink-red',
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={clsx(
            'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
            isRunning ? 'bg-emerald-500/20' : 'bg-slate-700'
          )}>
            {isRunning
              ? <Settings size={14} className="text-emerald-400 animate-spin-slow" />
              : <PauseCircle size={14} className="text-slate-400" />
            }
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-tight">
              {machine['Machine Name']}
            </p>
            <p className="text-[10px] text-slate-500">ID: {machine['Machine ID']}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <CriticBadge level={criticLevel} />
          {isUnattended && (
            <span className="flex items-center gap-0.5 text-[10px] text-orange-400 font-bold">
              <AlertTriangle size={10} /> Unattended
            </span>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between mb-2">
        <StatusBadge status={machine['Status']} />
        <div className="flex items-center gap-1 text-[10px] text-orange-400 font-semibold">
          <Zap size={10} />
          P{score}
        </div>
      </div>

      {/* Sensor bars */}
      <div className="space-y-1.5">
        <SensorBar label="🌡 Temp" value={machine['Current Temp']} min={machine['Min Temp']} max={machine['Max Temp']} unit="°" />
        <SensorBar label="💧 Hum" value={machine['Current H']} min={machine['Min H']} max={machine['Max H']} unit="%" />
        <SensorBar label="🔆 Lux" value={machine['Current Lux']} min={machine['Min Lux']} max={machine['Max Lux']} />
        <SensorBar label="🔊 Noise" value={machine['Current Noise']} min={machine['Min Noise']} max={machine['Max Noise']} />
      </div>

    </div>
  );
}

export default function MachineList({ onSelect, selectedId }) {
  const { filteredMachines, loading, getPriorityScore } = useData();
  const [search, setSearch] = useState('');

  const sorted = [...filteredMachines]
    .filter(m =>
      String(m['Machine ID']).includes(search) ||
      (m['Machine Name'] || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const aUnatt = (a['NHs RSSI'] || 0) > (a['RSSI Limit'] || 5) ? 1 : 0;
      const bUnatt = (b['NHs RSSI'] || 0) > (b['RSSI Limit'] || 5) ? 1 : 0;
      if (bUnatt !== aUnatt) return bUnatt - aUnatt;
      return getPriorityScore(b) - getPriorityScore(a);
    });

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-3 pb-3 shrink-0">
        <input
          type="text"
          placeholder="🔍 Search machine..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
        />
      </div>

      {/* Card list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-slate-800 animate-pulse" />
          ))
          : sorted.length === 0
            ? <p className="text-slate-500 text-sm text-center pt-8">No machines found</p>
            : sorted.map(m => (
              <MachineCard
                key={m['Machine ID']}
                machine={m}
                selected={selectedId === m['Machine ID']}
                onClick={() => onSelect(m['Machine ID'])}
              />
            ))
        }
      </div>
    </div>
  );
}
