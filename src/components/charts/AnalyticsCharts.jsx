import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Brush
} from 'recharts';
import { useData } from '../../context/DataContext';
import { SectionTitle } from '../ui/SharedComponents';
import clsx from 'clsx';

// ─── Multi-Activity Stacked Bar ────────────────────────────────────────

export function MultiActivityChart() {
  const { machines } = useData();

  const data = [...machines]
    .sort((a, b) => (b['Machine Idle TIme'] || 0) - (a['Machine Idle TIme'] || 0))
    .map(m => {
      const cycle = m['Cycle Time'] || 0;
      const idle = m['Machine Idle TIme'] || 0;
      return {
        name: m['Machine Name'],
        'Phase Offset': m['Phase Offset'] || 0,
        'Cycle Time 1': cycle,
        'Idle Time 1': idle,
        'Cycle Time 2': cycle,
        'Idle Time 2': idle,
      };
    });

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-lg p-3 text-xs space-y-1">
        <p className="font-bold text-white text-sm mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={`${p.dataKey}-${i}`} style={{ color: p.fill }}>
            {p.name || p.dataKey}: <span className="font-bold text-white">{p.value} min</span>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="glass rounded-xl p-4 flex flex-col h-full">
      <SectionTitle>Multi-Activity Chart (sorted by idle time)</SectionTitle>
      <div className="flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 30, right: 20, top: 5, bottom: 5 }}
            barSize={12}
          >
            <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={90} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
            <Bar dataKey="Phase Offset" name="Phase Offset" fill="transparent" stackId="a" legendType="none" />
            <Bar dataKey="Cycle Time 1" name="Cycle Time" fill="#3b82f6" stackId="a" />
            <Bar dataKey="Idle Time 1" name="Idle Time" fill="#ec4899" stackId="a" />
            <Bar dataKey="Cycle Time 2" name="Cycle Time" fill="#3b82f6" stackId="a" legendType="none" />
            <Bar dataKey="Idle Time 2" name="Idle Time" fill="#ec4899" stackId="a" radius={[0, 4, 4, 0]} legendType="none" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── LOG Line Chart ────────────────────────────────────────────────────

const LOG_PARAMS = [
  { key: 'Temperature', color: '#ef4444', emoji: '🌡' },
  { key: 'Humidity', color: '#0ea5e9', emoji: '💧' },
  { key: 'Lux', color: '#eab308', emoji: '🔆' },
  { key: 'Noise', color: '#8b5cf6', emoji: '🔊' },
];

const TIME_RANGES = ['All', 'Minutes', 'Hours', 'Daily'];
const STATUS_FILTERS = ['All', 'Running', 'Idle'];

export function LogChart({ fullPage = false }) {
  const { logs, machines } = useData();
  const [activeParams, setActiveParams] = useState(['Temperature', 'Humidity', 'Lux', 'Noise']);
  const [timeRange, setTimeRange] = useState('All');
  const [filterMachineId, setFilterMachineId] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const uniqueMachineIds = [...new Set(logs.map(l => l['Machine ID']))].sort();

  // Parse and filter logs
  const parsedLogs = logs
    .filter(l => filterMachineId === 'All' || l['Machine ID'] === Number(filterMachineId))
    .filter(l => statusFilter === 'All' || (l['Status'] || '').toLowerCase() === statusFilter.toLowerCase())
    .map(l => {
      const parts = (l['Time'] || '').split(' ');
      const dateParts = (parts[0] || '').split('/');
      const timeParts = (parts[1] || '').split(':');
      return {
        ...l,
        timestamp: new Date(
          Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]),
          Number(timeParts[0]), Number(timeParts[1]), Number(timeParts[2] || 0)
        ),
        timeLabel: parts[1] || '',
      };
    })
    .sort((a, b) => a.timestamp - b.timestamp);

  // Time range filtering
  const now = parsedLogs.length > 0 ? parsedLogs[parsedLogs.length - 1].timestamp : new Date();
  const filtered = parsedLogs.filter(l => {
    const diff = (now - l.timestamp) / 1000;
    if (timeRange === 'Minutes') return diff <= 3600;
    if (timeRange === 'Hours') return diff <= 86400;
    if (timeRange === 'Daily') return diff <= 86400 * 30;
    return true;
  });

  // Build chart data (group by time)
  const grouped = {};
  filtered.forEach(l => {
    const key = l['Time'];
    if (!grouped[key]) grouped[key] = { time: l['timeLabel'] };
    LOG_PARAMS.forEach(p => {
      if (!grouped[key][p.key]) grouped[key][p.key] = l[p.key];
    });
  });
  const chartData = Object.values(grouped);

  const toggle = (key) => {
    setActiveParams(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-lg p-3 text-xs space-y-1">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.dataKey}: <span className="font-bold text-white">{p.value}</span>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="glass rounded-xl p-4 flex flex-col h-full">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <SectionTitle>LOG Visualization</SectionTitle>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Machine filter */}
          <select
            value={filterMachineId}
            onChange={e => setFilterMachineId(e.target.value)}
            className="bg-[#151e2e] border border-[#1f2a3c] text-xs text-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Machines</option>
            {uniqueMachineIds.map(id => {
              const mName = machines.find(m => m['Machine ID'] === id)?.['Machine Name'] || `Machine ${id}`;
              return <option key={id} value={id}>{mName}</option>;
            })}
          </select>

          {/* Time range */}
          {TIME_RANGES.map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={clsx(
                'text-xs px-2.5 py-1 rounded-lg border transition-all',
                timeRange === r
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
              )}
            >
              {r}
            </button>
          ))}

          {/* Status filter */}
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={clsx(
                'text-xs px-2.5 py-1 rounded-lg border transition-all',
                statusFilter === s
                  ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
              )}
            >
              {s}
            </button>
          ))}

          {/* Param toggles */}
          {LOG_PARAMS.map(p => (
            <button
              key={p.key}
              onClick={() => toggle(p.key)}
              className={clsx(
                'text-xs px-2 py-0.5 rounded-full border transition-all',
                activeParams.includes(p.key)
                  ? 'border-opacity-60 text-white'
                  : 'border-slate-700 text-slate-500 opacity-50'
              )}
              style={activeParams.includes(p.key) ? {
                backgroundColor: `${p.color}20`,
                borderColor: `${p.color}60`,
                color: p.color,
              } : {}}
            >
              {p.emoji} {p.key}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 10 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
            {LOG_PARAMS.filter(p => activeParams.includes(p.key)).map(p => (
              <Line
                key={p.key}
                type="monotone"
                dataKey={p.key}
                stroke={p.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
            <Brush dataKey="time" height={18} stroke="#334155" fill="#0f172a" travellerWidth={6}
              style={{ fontSize: 10 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
