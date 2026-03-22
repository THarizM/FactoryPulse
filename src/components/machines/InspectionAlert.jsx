import React from 'react';
import { useData } from '../../context/DataContext';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { SectionTitle } from '../ui/SharedComponents';

export default function InspectionAlert() {
  const { machines, selectedMachineId } = useData();
  const machine = machines.find(m => m['Machine ID'] === selectedMachineId);

  if (!machine) {
    return (
      <div className="glass rounded-xl p-4 flex flex-col items-center justify-center h-full text-center text-slate-500 gap-3">
        <Clock size={32} className="opacity-50" />
        <p className="text-sm">Select a machine to see inspection status</p>
      </div>
    );
  }

  const freq = machine['Frequency Of Inspection'] || 0;
  const lastInspected = machine['Last Inspection'] || 0;
  const diff = freq - lastInspected;

  let statusConfig = {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    icon: <CheckCircle className="w-8 h-8" />,
    message: ''
  };

  if (diff > 0) {
    statusConfig.color = 'text-emerald-400';
    statusConfig.bg = 'bg-emerald-500/10 border-emerald-500/20';
    statusConfig.icon = <CheckCircle className="w-8 h-8" />;
    statusConfig.message = `This machine is needed to be inspected after ${diff} day${diff > 1 ? 's' : ''}.`;
  } else if (diff === 0) {
    statusConfig.color = 'text-yellow-400';
    statusConfig.bg = 'bg-yellow-500/10 border-yellow-500/20';
    statusConfig.icon = <AlertCircle className="w-8 h-8 animate-pulse" />;
    statusConfig.message = 'This machine is to be inspected today.';
  } else {
    const pastDays = Math.abs(diff);
    statusConfig.color = 'text-red-400';
    statusConfig.bg = 'bg-red-500/10 border-red-500/20';
    statusConfig.icon = <AlertCircle className="w-8 h-8 animate-pulse" />;
    statusConfig.message = `This machine is past inspection for ${pastDays} day${pastDays > 1 ? 's' : ''}.`;
  }

  return (
    <div className="glass rounded-xl p-4 flex flex-col h-full">
      <SectionTitle>Inspection Status</SectionTitle>
      
      <div className="flex-1 flex items-center justify-center p-2 min-h-0">
        <div className={`flex-1 w-full h-full max-h-[220px] p-5 rounded-2xl border ${statusConfig.bg} flex flex-col items-center justify-center text-center gap-3 transition-all duration-300 overflow-hidden`}>
          <div className={`${statusConfig.color} shrink-0`}>
            {statusConfig.icon}
          </div>
          <div className="flex-1 flex items-center justify-center min-h-0">
            <p className={`text-base font-bold ${statusConfig.color} leading-snug line-clamp-3`}>
              {statusConfig.message}
            </p>
          </div>
          <div className="flex justify-center gap-4 mt-2 opacity-80 shrink-0">
            <div className="text-center">
              <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5">Frequency</p>
              <p className="text-xs font-bold text-slate-300">Every {freq} days</p>
            </div>
            <div className="w-px bg-slate-700/50 self-stretch"></div>
            <div className="text-center">
              <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5">Last Inspected</p>
              <p className="text-xs font-bold text-slate-300">{lastInspected} days ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
