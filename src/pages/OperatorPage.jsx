import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useData } from '../context/DataContext';
import { SectionTitle, UtilizationBar, EmptyState } from '../components/ui/SharedComponents';
import GlobalFilters from '../components/layout/GlobalFilters';
import { Users } from 'lucide-react';
import clsx from 'clsx';

function OperatorDonut({ operators, selectedIds, onToggle }) {
  const active = selectedIds.length > 0 ? operators.filter(o => selectedIds.includes(o['Operator ID'])) : operators;
  const totalWork = active.reduce((s, o) => s + (o['Total Working Time'] || 0), 0);
  const totalIdle = active.reduce((s, o) => s + (o['Total Idle Time'] || 0), 0);

  const data = [
    { name: 'Working Time', value: totalWork, color: '#0ea5e9' },
    { name: 'Idle Time', value: totalIdle, color: '#f97316' },
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs">
        <p className="font-bold" style={{ color: payload[0].payload.color }}>{payload[0].name}</p>
        <p className="text-white">{payload[0].value} min</p>
      </div>
    );
  };

  return (
    <div className="glass rounded-xl p-4">
      <SectionTitle>Operator Time Distribution</SectionTitle>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {operators.map(o => (
          <button
            key={o['Operator ID']}
            onClick={() => onToggle(o['Operator ID'])}
            className={clsx(
              'text-[10px] px-2 py-0.5 rounded-full border transition-all',
              selectedIds.includes(o['Operator ID'])
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-sky-600'
            )}
          >
            Op {o['Operator ID']}
          </button>
        ))}
      </div>
      <div className="h-52">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color}
                  stroke={entry.name === 'Idle Time' ? '#f97316' : 'transparent'}
                  strokeWidth={entry.name === 'Idle Time' ? 2 : 0}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function OperatorPage() {
  const { filteredOperators, operators, loading } = useData();
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalcMessage, setRecalcMessage] = useState('');

  const handleRecalculate = async (e) => {
    if (e) e.preventDefault();
    try {
      fetch('http://localhost:5678/webhook/aeb08f17-9131-4136-9a96-c5969121b8e9', { mode: 'no-cors' });
    } catch (e) {}
    setRecalcMessage("Allowances are being recalculated...");
    setIsRecalculating(true);
    setTimeout(() => {
      setIsRecalculating(false);
      setRecalcMessage('');
    }, 5 * 60 * 1000);
  };

  const lastUpdateA = operators[0]?.['Time(A)'] || 'N/A';

  const toggleId = (id) => setSelectedIds(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const shown = filteredOperators.filter(o =>
    o['Operator ID'].toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-[#1f2a3c] bg-[#0c1322]/80 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-sky-400" />
            <h1 className="text-base font-bold text-white">Operator Analysis</h1>
            <span className="text-xs text-slate-500">{operators.length} total</span>
          </div>
          <GlobalFilters />
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden p-4 gap-4">
        {/* Left: operator cards */}
        <div className="w-80 flex flex-col gap-3 shrink-0">
          <input
            type="text"
            placeholder="🔍 Search operator..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />

          <div className="flex-1 overflow-y-auto space-y-3 pb-4">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-800 animate-pulse" />)
              : shown.length === 0
                ? <EmptyState />
                : shown.map(op => {
                  const util = op['Total Working Time'] / ((op['Total Working Time'] || 0) + (op['Total Idle Time'] || 0));
                  const machineCount = (op['Machines Operated'] || '').split(',').length;
                  const overloaded = machineCount > 2;
                  const emojis = ['A', 'B', 'C', 'D', 'E', 'F'];
                  const opEmoji = ['👷', '🔧', '⚙️', '🏭', '👨‍🔬', '🛠️'][emojis.indexOf(op['Operator ID']) % 6] || '👷';
                  const selected = selectedIds.includes(op['Operator ID']);

                  return (
                    <div
                      key={op['Operator ID']}
                      onClick={() => toggleId(op['Operator ID'])}
                      className={clsx(
                        'glass rounded-xl p-4 cursor-pointer transition-all duration-200 hover:scale-[1.01] animate-fade-in border',
                        selected ? 'border-sky-500/40 bg-sky-500/5' : 'border-transparent',
                        overloaded && 'outline outline-1 outline-red-500/30'
                      )}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="text-2xl">{opEmoji}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-white">Operator {op['Operator ID']}</p>
                            {overloaded && (
                              <span className="text-[10px] text-red-400 font-bold bg-red-500/10 px-2 py-0.5 rounded-full">
                                ⚠ Overloaded
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">Machines: {op['Machines Operated']}</p>
                        </div>
                      </div>

                      <UtilizationBar value={isNaN(util) ? 0 : util} label="Utilization" />

                      <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
                        <span className="text-slate-500">Working: <span className="text-sky-400 font-bold">{op['Total Working Time']}m</span></span>
                        <span className="text-slate-500">Idle: <span className="text-orange-400 font-bold">{op['Total Idle Time']}m</span></span>
                      </div>
                      <div className="mt-2 flex gap-2 text-[10px]">
                        {op['Temp Allowance'] && <span className="text-slate-500" title="Temperature">🌡️ <span className="text-emerald-400 font-bold">{op['Temp Allowance']}%</span></span>}
                        {op['Noise Allowance'] && <span className="text-slate-500" title="Noise">🔊 <span className="text-emerald-400 font-bold">{op['Noise Allowance']}%</span></span>}
                        {op['Illumination Allowance'] && <span className="text-slate-500" title="Illumination">💡 <span className="text-emerald-400 font-bold">{op['Illumination Allowance']}%</span></span>}
                        {op['Humidity Allowance'] && <span className="text-slate-500" title="Humidity">💧 <span className="text-emerald-400 font-bold">{op['Humidity Allowance']}%</span></span>}
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>

        {/* Right: donut chart + summary */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          <OperatorDonut operators={filteredOperators} selectedIds={selectedIds} onToggle={toggleId} />

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Operators', value: operators.length, color: 'text-sky-400', icon: '👷' },
              { label: 'Avg Utilization', value: (() => {
                const avg = operators.reduce((s, o) => {
                  const u = o['Total Working Time'] / ((o['Total Working Time'] || 0) + (o['Total Idle Time'] || 0));
                  return s + (isNaN(u) ? 0 : u);
                }, 0) / (operators.length || 1);
                return `${(avg * 100).toFixed(0)}%`;
              })(), color: 'text-green-400', icon: '📊' },
              { label: 'Overloaded', value: operators.filter(o => (o['Machines Operated'] || '').split(',').length > 2).length, color: 'text-red-400', icon: '⚠' },
            ].map(s => (
              <div key={s.label} className="glass rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">{s.icon}</div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Action Panel */}
          <div className="glass rounded-xl p-5 border border-sky-500/20 bg-gradient-to-br from-sky-500/5 to-blue-900/10 mt-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Allowance Management</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Last allowance calculation: <span className="text-sky-400 font-medium">{lastUpdateA}</span></p>
              </div>
              <button
                type="button"
                onClick={handleRecalculate}
                disabled={isRecalculating}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200",
                  isRecalculating
                    ? "bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed"
                    : "bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20 active:scale-[0.98]"
                )}
              >
                <Users size={14} />
                {isRecalculating ? 'Recalculating...' : 'Recalculate Allowances'}
              </button>
            </div>
            {recalcMessage && (
              <div className="text-xs text-center text-sky-400 animate-pulse font-medium bg-sky-500/5 py-2 rounded-lg border border-sky-500/10">
                {recalcMessage}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
