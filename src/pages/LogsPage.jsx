import React from 'react';
import { LogChart } from '../components/charts/AnalyticsCharts';
import GlobalFilters from '../components/layout/GlobalFilters';
import { BarChart3 } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function LogsPage() {
  const { logs, machines } = useData();

  const uniqueMachines = [...new Set(logs.map(l => l['Machine ID']))].length;
  const timeRange = (() => {
    if (!logs.length) return '—';
    const times = logs.map(l => new Date((l['Time'] || '').replace(/(\d+)\/(\d+)\/(\d+)/, '$3-$2-$1')));
    const valid = times.filter(t => !isNaN(t));
    if (!valid.length) return `${logs.length} records`;
    const min = new Date(Math.min(...valid));
    const max = new Date(Math.max(...valid));
    return `${min.toLocaleDateString()} – ${max.toLocaleDateString()}`;
  })();

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-[#1f2a3c] bg-[#0c1322]/80 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BarChart3 size={18} className="text-sky-400" />
            <h1 className="text-base font-bold text-white">Logs & Trends</h1>
            <span className="text-xs text-slate-500">{logs.length} records | {uniqueMachines} machines | {timeRange}</span>
          </div>
          <GlobalFilters />
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-4 flex flex-col gap-4">
        {/* Full-page log chart */}
        <div className="flex-1 min-h-0">
          <LogChart fullPage />
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(() => {
            const temps = logs.map(l => l['Temperature']).filter(v => v > 0);
            const hums = logs.map(l => l['Humidity']).filter(v => v > 0);
            const lux = logs.map(l => l['Lux']).filter(v => v > 0);
            const noise = logs.map(l => l['Noise']).filter(v => v > 0);
            const avg = arr => arr.length ? (arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1) : '—';
            return [
              { emoji: '🌡', label: 'Avg Temperature', value: `${avg(temps)}°C`, color: 'text-red-400' },
              { emoji: '💧', label: 'Avg Humidity', value: `${avg(hums)}%`, color: 'text-sky-400' },
              { emoji: '🔆', label: 'Avg Illumination', value: `${avg(lux)} lux`, color: 'text-yellow-400' },
              { emoji: '🔊', label: 'Avg Noise', value: `${avg(noise)} dB`, color: 'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="glass rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">{s.emoji}</div>
                <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ));
          })()}
        </div>
      </div>
    </div>
  );
}
