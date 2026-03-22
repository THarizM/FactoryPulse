import React, { useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import clsx from 'clsx';
import { useData } from '../../context/DataContext';
import { StatusBadge, CriticBadge, SensorBar, SectionTitle, UtilizationBar } from '../ui/SharedComponents';
import { Users, Thermometer, Droplets, Volume2, Sun, CheckCircle, AlertCircle } from 'lucide-react';

const COLORS = ['#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#ec4899'];
const IDLE_COLOR = '#f97316';
const WORK_COLOR = '#0ea5e9';

function EnvRow({ icon: Icon, label, value, min, max, unit, emoji }) {
  const outOfRange = value < min || value > max;
  return (
    <div className={clsx(
      'flex items-center justify-between px-3 py-2 rounded-lg',
      outOfRange ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-800/60'
    )}>
      <div className="flex items-center gap-2">
        <span className="text-base">{emoji}</span>
        <span className="text-xs text-slate-400">{label}</span>
      </div>
      <div className="text-right">
        <span className={clsx('text-sm font-bold', outOfRange ? 'text-red-400' : 'text-white')}>
          {value}{unit}
        </span>
        <p className="text-[10px] text-slate-500">{min}–{max}{unit}</p>
      </div>
    </div>
  );
}

function MachineDonut({ machine }) {
  const data = [
    { name: 'Cycle Time', value: machine['Cycle Time'] || 0, color: WORK_COLOR },
    { name: 'Idle Time', value: machine['Machine Idle TIme'] || 0, color: IDLE_COLOR },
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
    <div>

      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%" cy="50%"
              innerRadius={45} outerRadius={70}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={entry.color}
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

export default function MachineDetail() {
  const { machines, operators, selectedMachineId } = useData();
  const machine = machines.find(m => m['Machine ID'] === selectedMachineId);

  if (!machine) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 gap-3">
        <div className="text-5xl">🏭</div>
        <p className="text-sm">Select a machine to see details</p>
      </div>
    );
  }

  const isUnattended = (machine['NHs RSSI'] || 0) > (machine['RSSI Limit'] || 5);
  const opIds = (machine['Accessed By operators'] || '').split(',').map(s => s.trim());
  const machineOps = operators.filter(o => opIds.includes(o['Operator ID']));
  const cycleTime = machine['Cycle Time'] || 0;
  const idleTime = machine['Machine Idle TIme'] || 0;
  const total = cycleTime + idleTime;
  const efficiency = total > 0 ? (cycleTime / total) * 100 : 0;
  const errorCount = machine['Error Present'] || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {/* Overview */}
      <div className="glass rounded-xl p-4 animate-fade-in">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-white">{machine['Machine Name']}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{machine['Machine Description']}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={machine['Status']} />
            <CriticBadge level={machine['Critic Level']} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-800/60 rounded-lg py-1.5 px-2">
            <p className="text-[10px] text-slate-500">Cycle Time</p>
            <p className="text-sm font-bold text-sky-400">{machine['Cycle Time']}m</p>
          </div>
          <div className="bg-slate-800/60 rounded-lg py-1.5 px-2">
            <p className="text-[10px] text-slate-500">Idle Time</p>
            <p className={clsx('text-sm font-bold', machine['Machine Idle TIme'] > 0 ? 'text-orange-400' : 'text-emerald-400')}>
              {machine['Machine Idle TIme']}m
            </p>
          </div>
          <div className="bg-slate-800/60 rounded-lg py-1.5 px-2">
            <p className="text-[10px] text-slate-500">Efficiency</p>
            <p className="text-sm font-bold text-green-400">{efficiency.toFixed(0)}%</p>
          </div>
        </div>

        {/* Compact Operators block */}
        <div className="border-t border-slate-700/50 pt-2 mt-2">
          <p className="text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Assigned Operators</p>
          {machineOps.length === 0 ? (
            <p className="text-[10px] text-slate-500">None</p>
          ) : (
            <div className="space-y-1">
              {machineOps.map(op => (
                <div key={op['Operator ID']} className="flex items-center justify-between bg-slate-800/40 rounded px-2 py-1">
                  <span className="text-xs text-slate-200 font-medium">Operator {op['Operator ID']}</span>
                  <span className="text-[10px] text-slate-400">
                    <span className="text-sky-400">{op['Total Working Time']}m</span> Work / <span className="text-orange-400">{op['Total Idle Time']}m</span> Idle
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Operator presence */}
        <div className={clsx(
          'mt-3 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs',
          isUnattended ? 'bg-orange-500/10 border border-orange-500/20 text-orange-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
        )}>
          <Users size={13} />
          {isUnattended ? '⚠ Machine unattended (RSSI > limit)' : `✓ Nearest: Operator ${machine['Nearest Handler ID']} (RSSI: ${machine['NHs RSSI']})`}
        </div>

        {/* Error */}
        {errorCount > 0 && (
          <div className="mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertCircle size={13} /> {errorCount} Error(s) Present
          </div>
        )}
      </div>

      {/* Environmental Analysis */}
      <div className="glass rounded-xl p-4 animate-fade-in">
        <SectionTitle icon={<Thermometer size={14} />}>Environmental</SectionTitle>
        <div className="space-y-2">
          <EnvRow emoji="🌡" label="Temperature" value={machine['Current Temp']} min={machine['Min Temp']} max={machine['Max Temp']} unit="°C" />
          <EnvRow emoji="💧" label="Humidity" value={machine['Current H']} min={machine['Min H']} max={machine['Max H']} unit="%" />
          <EnvRow emoji="🔆" label="Illumination" value={machine['Current Lux']} min={machine['Min Lux']} max={machine['Max Lux']} unit=" lux" />
          <EnvRow emoji="🔊" label="Noise" value={machine['Current Noise']} min={machine['Min Noise']} max={machine['Max Noise']} unit=" dB" />
        </div>
      </div>

      {/* Utilization Donut */}
      <div className="glass rounded-xl p-4 animate-fade-in flex flex-col justify-center">
        <SectionTitle>Utilization Chart</SectionTitle>
        <MachineDonut machine={machine} />
      </div>
    </div>
  );
}
