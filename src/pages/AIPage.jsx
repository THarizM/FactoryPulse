import React, { useEffect, useState } from 'react';
import { useData } from '../context/DataContext';
import { SectionTitle } from '../components/ui/SharedComponents';
import GlobalFilters from '../components/layout/GlobalFilters';
import { Brain, Zap, AlertTriangle, CheckCircle, User, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

function AIPredictiveBanner({ machines }) {
  // Simple predictive: if temp within 5 of max, warn
  const alerts = machines.filter(m => {
    const margin = m['Max Temp'] - m['Current Temp'];
    return margin >= 0 && margin <= 5 && m['Current Temp'] > 0;
  });

  if (alerts.length === 0) return null;
  return (
    <div className="glass rounded-xl p-4 border border-orange-500/30 bg-orange-500/5">
      <SectionTitle icon={<TrendingUp size={14} />}>Predictive Alerts</SectionTitle>
      <div className="space-y-2">
        {alerts.map(m => {
          const remaining = m['Max Temp'] - m['Current Temp'];
          return (
            <div key={m['Machine ID']} className="flex items-center gap-2 text-sm">
              <AlertTriangle size={14} className="text-orange-400 shrink-0" />
              <span className="text-orange-200">
                <strong>{m['Machine Name']}</strong>: Temperature will exceed limit in ~
                <strong>{Math.max(1, remaining * 2)} min</strong> (now {m['Current Temp']}°, max {m['Max Temp']}°)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PriorityScoreCard({ machines, getPriorityScore }) {
  const sorted = [...machines].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-red-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-emerald-400';
  };

  return (
    <div className="glass rounded-xl p-4">
      <SectionTitle icon={<Zap size={14} />}>Smart Priority Scores</SectionTitle>
      <div className="space-y-2">
        {sorted.map(m => {
          const score = getPriorityScore(m);
          const pct = score;
          return (
            <div key={m['Machine ID']} className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-32 truncate">{m['Machine Name']}</span>
              <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: score >= 70 ? '#ef4444' : score >= 40 ? '#f97316' : '#22c55e'
                  }}
                />
              </div>
              <span className={clsx('text-xs font-bold w-8 text-right', getScoreColor(score))}>
                {score}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-slate-600 mt-2">Score = Criticality(40%) + Idle Time(30%) + Unattended(30%)</p>
    </div>
  );
}

function EfficiencyScoreCard({ machines }) {
  return (
    <div className="glass rounded-xl p-4">
      <SectionTitle>Machine Efficiency Scores</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {machines.map(m => {
          const eff = m['Cycle Time'] ? (m['Operator Working Time'] / m['Cycle Time']) * 100 : 0;
          const color = eff >= 80 ? '#22c55e' : eff >= 50 ? '#eab308' : '#ef4444';
          return (
            <div key={m['Machine ID']} className="bg-slate-800/60 rounded-lg p-3 text-center">
              <p className="text-[10px] text-slate-500 mb-1">{m['Machine Name']}</p>
              <p className="text-xl font-bold" style={{ color }}>{eff.toFixed(0)}%</p>
              <p className="text-[10px] text-slate-600">Efficiency</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AIPage() {
  const { aiInsights, machines, operators, getPriorityScore } = useData();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState([]);
  const [assignMachine, setAssignMachine] = useState(null);
  const [macWebhookMessage, setMacWebhookMessage] = useState('');
  const [machineWebhookMessage, setMachineWebhookMessage] = useState('');
  const [isMacDisabled, setIsMacDisabled] = useState(false);
  const [isMachineDisabled, setIsMachineDisabled] = useState(false);

  const handleMACWebhook = async (e) => {
    if (e) e.preventDefault();
    try {
      fetch('http://localhost:5678/webhook/d676fa70-e6e6-42c3-b592-a2d51cae2a88', { mode: 'no-cors' });
    } catch (e) {}
    setMacWebhookMessage("New AI recommendation is being generated...");
    setIsMacDisabled(true);
    setTimeout(() => {
      setIsMacDisabled(false);
      setMacWebhookMessage('');
    }, 5 * 60 * 1000);
  };

  const handleMachineWebhook = async (e) => {
    if (e) e.preventDefault();
    try {
      fetch('http://localhost:5678/webhook/6bb34928-28e1-4b59-abda-0d40265db2a9', { mode: 'no-cors' });
    } catch (e) {}
    setMachineWebhookMessage("New AI recommendation is being generated...");
    setIsMachineDisabled(true);
    setTimeout(() => {
      setIsMachineDisabled(false);
      setMachineWebhookMessage('');
    }, 5 * 60 * 1000);
  };

  const macInsight = aiInsights[0]?.['AI Summary On MAC'] || '';
  const machineInsight = aiInsights[0]?.['AI Summary On Machines'] || '';
  const lastUpdateMAC = aiInsights[0]?.['Time (MAC)'] || 'N/A';
  const lastUpdateAM = aiInsights[0]?.['Time (AM)'] || 'N/A';

  const unattendedMachines = machines.filter(m => (m['NHs RSSI'] || 0) > (m['RSSI Limit'] || 5));

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-[#1f2a3c] bg-[#0c1322]/80 backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain size={18} className="text-sky-400" />
            <h1 className="text-base font-bold text-white">AI Insights & Optimization</h1>
          </div>
          <GlobalFilters />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Scrolling marquee of insights (Live Feed moved to top) */}
        <div className="glass rounded-xl p-3 overflow-hidden border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase shrink-0">Live Feed</span>
          </div>
          <div className="overflow-hidden">
            <div className="animate-marquee whitespace-nowrap text-sm text-slate-300">
              {machines.map(m => (
                <span key={m['Machine ID']} className="mr-12">
                  {m['Machine Idle TIme'] > 0 ? '⚠' : '✓'} {m['Machine Name']}: {m['Status']} | Temp: {m['Current Temp']}° | Priority: {getPriorityScore(m)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* AI MAC Summary Panel */}
          <div className="glass rounded-xl p-5 border border-sky-500/20 bg-gradient-to-br from-sky-500/5 to-blue-900/10 flex flex-col h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-sky-400" />
                <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">AI MAC Summary (Operator Assignment)</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Last update: {lastUpdateMAC}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-4 pr-1 custom-scrollbar">
              <p className="text-sm text-slate-300 leading-relaxed">
                {macInsight || 'No MAC insights available.'}
              </p>
            </div>

            <div className="mt-auto pt-3 border-t border-slate-700/30 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleMACWebhook}
                disabled={isMacDisabled}
                className={clsx(
                  "w-full flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg transition-all duration-200",
                  isMacDisabled 
                    ? "bg-slate-800/50 border border-slate-700 text-slate-500 cursor-not-allowed" 
                    : "bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20 active:scale-[0.98]"
                )}
              >
                <Zap size={12} /> {isMacDisabled ? 'Generating...' : 'Regenerate AI Sentences'}
              </button>
              {macWebhookMessage && (
                <div className="text-[10px] text-center text-sky-400 animate-pulse font-medium">
                  {macWebhookMessage}
                </div>
              )}
            </div>
          </div>

          {/* AI Overall Summary Panel */}
          <div className="glass rounded-xl p-5 border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-indigo-900/10 flex flex-col h-[320px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-purple-400" />
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">AI Overall Summary & Recommendation</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Last update: {lastUpdateAM}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto mb-4 pr-1 custom-scrollbar">
              <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {machineInsight || 'No Machine insights available.'}
              </div>
            </div>

            <div className="mt-auto pt-3 border-t border-slate-700/30 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleMachineWebhook}
                disabled={isMachineDisabled}
                className={clsx(
                  "w-full flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg transition-all duration-200",
                  isMachineDisabled 
                    ? "bg-slate-800/50 border border-slate-700 text-slate-500 cursor-not-allowed" 
                    : "bg-purple-500/10 border border-purple-500/30 text-purple-300 hover:bg-purple-500/20 active:scale-[0.98]"
                )}
              >
                <Zap size={12} /> {isMachineDisabled ? 'Generating...' : 'Regenerate AI Recommendation'}
              </button>
              {machineWebhookMessage && (
                <div className="text-[10px] text-center text-purple-400 animate-pulse font-medium">
                  {machineWebhookMessage}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Predictive Alerts */}
        <AIPredictiveBanner machines={machines} />



        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <PriorityScoreCard machines={machines} getPriorityScore={getPriorityScore} />
          <EfficiencyScoreCard machines={machines} />
        </div>
      </div>
    </div>
  );
}
