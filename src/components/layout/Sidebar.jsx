import React from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Users, Brain, BarChart3, Settings, RefreshCw, Wifi } from 'lucide-react';
import { useData } from '../../context/DataContext';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: Activity, label: 'Machines', end: true },
  { to: '/operators', icon: Users, label: 'Operators' },
  { to: '/ai-insights', icon: Brain, label: 'AI Insights' },
  { to: '/logs', icon: BarChart3, label: 'Logs & Trends' },
];

export default function Sidebar() {
  const { loading, lastUpdated, refresh, error } = useData();

  return (
    <aside className="h-screen w-20 flex flex-col items-center py-4 gap-2 bg-[#0c1322]/95 border-r border-[#1f2a3c] z-50 shrink-0">
      {/* Logo */}
      <div className="mb-4 flex flex-col items-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <Activity size={20} className="text-white" />
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => clsx(
              'flex flex-col items-center gap-1 w-16 py-3 px-1 rounded-xl text-center transition-all duration-200 group',
              isActive
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30 shadow-lg shadow-sky-500/10'
                : 'text-slate-500 hover:text-slate-300 hover:bg-[#1f2a3c]'
            )}
          >
            <Icon size={18} />
            <span className="text-[10px] font-medium leading-tight">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom status */}
      <div className="flex flex-col items-center gap-2 mt-auto">
        {/* Status dot */}
        <div className={clsx('w-2 h-2 rounded-full', error ? 'bg-red-500' : 'bg-emerald-500 animate-pulse-dot')} title={error || 'Connected'} />

        {/* Refresh */}
        <button
          onClick={refresh}
          className="w-10 h-10 rounded-xl bg-[#151e2e] hover:bg-[#1f2a3c] flex items-center justify-center transition-colors duration-200 text-slate-400 hover:text-sky-400"
          title="Refresh data"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
    </aside>
  );
}
