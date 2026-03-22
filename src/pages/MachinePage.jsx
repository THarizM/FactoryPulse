import React from 'react';
import { useData } from '../context/DataContext';
import MachineList from '../components/machines/MachineList';
import MachineDetail from '../components/machines/MachineDetail';
import { MultiActivityChart } from '../components/charts/AnalyticsCharts';
import InspectionAlert from '../components/machines/InspectionAlert';
import GlobalFilters from '../components/layout/GlobalFilters';
import { Activity, Clock, AlertTriangle } from 'lucide-react';

export default function MachinePage() {
  const { machines, selectedMachineId, setSelectedMachineId, loading } = useData();
  
  const runningCount = machines.filter(m => m['Status'] === 'Running').length;
  const unattendedCount = machines.filter(m => (m['NHs RSSI'] || 0) > (m['RSSI Limit'] || 5)).length;
  const idleCount = machines.filter(m => m['Machine Idle TIme'] > 0).length;

  const unattendedM = machines.filter(m => (m['NHs RSSI'] || 0) > (m['RSSI Limit'] || 5));
  const lvl5 = unattendedM.filter(m => m['Critic Level'] === 5);
  const lvl4 = unattendedM.filter(m => m['Critic Level'] === 4);
  const lvl3 = unattendedM.filter(m => m['Critic Level'] === 3);

  let alertBanner = null;
  if (lvl5.length > 0) {
    alertBanner = { level: 5, color: 'bg-red-500/90 text-white', label: lvl5.map(m => m['Machine Name']).join(', ') };
  } else if (lvl4.length > 0) {
    alertBanner = { level: 4, color: 'bg-orange-500/90 text-white', label: lvl4.map(m => m['Machine Name']).join(', ') };
  } else if (lvl3.length > 0) {
    alertBanner = { level: 3, color: 'bg-yellow-500/90 text-yellow-900', label: lvl3.map(m => m['Machine Name']).join(', ') };
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header bar */}
      <div className="shrink-0 px-4 py-3 border-b border-slate-800 bg-slate-900/50 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Activity size={18} className="text-sky-400" />
            <h1 className="text-base font-bold text-white">Machine Monitoring</h1>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-dot" />
                {runningCount} Running
              </span>
              <span className="text-slate-600">|</span>
              {unattendedCount > 0 && (
                <span className="flex items-center gap-1 text-orange-400">
                  <AlertTriangle size={11} /> {unattendedCount} Unattended
                </span>
              )}
              {idleCount > 0 && (
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock size={11} /> {idleCount} with Idle Time
                </span>
              )}
            </div>
          </div>
          <GlobalFilters />
        </div>
      </div>

      {/* Critical Unattended Alert Banner */}
      {alertBanner && (
        <div className={`shrink-0 w-full px-4 py-2.5 text-sm text-center font-bold tracking-wide shadow-lg z-10 ${alertBanner.color} whitespace-nowrap overflow-hidden text-ellipsis border-b border-white/20`}>
          <AlertTriangle size={16} className="inline-block mr-2 mb-0.5" />
          CRITICAL UNATTENDED (Level {alertBanner.level}): {alertBanner.label}
        </div>
      )}

      {/* Main body */}
      <div className="flex flex-1 min-h-0 bg-[#090e17]">
        {/* LEFT: machine list */}
        <div className="w-80 shrink-0 border-r border-[#1f2a3c] flex flex-col pt-3 bg-[#0c1322]/80">
          <MachineList onSelect={setSelectedMachineId} selectedId={selectedMachineId} />
        </div>

        {/* RIGHT: details + charts single scroll view */}
        <div className="flex-1 overflow-y-auto p-5 pb-10 space-y-4">
          {/* Detail panel (Full width horizontal span inside container) */}
          <div className="shrink-0">
            <MachineDetail />
          </div>

          {/* Bottom analytics */}
          <div className="flex flex-col lg:flex-row gap-4 h-[350px]">
            <div className="flex-[2] min-w-0 h-full">
              <MultiActivityChart />
            </div>
            <div className="flex-1 min-w-0 h-full">
              <InspectionAlert />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
