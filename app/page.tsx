'use client';

import dynamic from 'next/dynamic';
import {
  Activity,
  AlertTriangle,
  Bot,
  GitBranch,
  LayoutDashboard,
  Radio,
  Settings,
  Shield,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

// Dynamic import — disables SSR for ReactFlow (avoids window/document errors)
const TopologyCanvas = dynamic(
  () => import('./components/TopologyCanvas'),
  { ssr: false }
);

// ─────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Topology' },
  { icon: Activity,        label: 'Live Logs' },
  { icon: AlertTriangle,   label: 'Incidents' },
  { icon: Bot,             label: 'AI Agent' },
  { icon: GitBranch,       label: 'Patches' },
  { icon: Shield,          label: 'Security' },
];

// Stats change when anomaly fires
const HEALTHY_STATS = [
  { label: 'Services Online', value: '4 / 4',   color: 'text-emerald-400' },
  { label: 'Error Rate',      value: '0.1%',     color: 'text-emerald-400' },
  { label: 'Avg Latency',     value: '30ms',     color: 'text-sky-400'     },
  { label: 'Throughput',      value: '1.37k/s',  color: 'text-sky-400'     },
];

const ANOMALY_STATS = [
  { label: 'Services Online', value: '2 / 4',   color: 'text-red-400'     },
  { label: 'Error Rate',      value: '38.7%',    color: 'text-red-400'     },
  { label: 'Avg Latency',     value: '1.3s',     color: 'text-amber-400'   },
  { label: 'Throughput',      value: '210/s',    color: 'text-amber-400'   },
];

// ─────────────────────────────────────────────
//  Page
// ─────────────────────────────────────────────
export default function DashboardPage() {
  const [activeNav,    setActiveNav]    = useState(0);
  const [anomalyActive, setAnomalyActive] = useState(false);

  const stats = anomalyActive ? ANOMALY_STATS : HEALTHY_STATS;

  return (
    <div className="flex h-screen w-full overflow-hidden">

      {/* ── Left Sidebar ──────────────────────── */}
      <aside className="flex flex-col w-16 bg-slate-900/80 border-r border-slate-800/60 backdrop-blur-sm z-20 flex-shrink-0">

        {/* Logo */}
        <div className="flex items-center justify-center h-16 border-b border-slate-800/60">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-sky-500/30">
              <Zap size={16} className="text-slate-950 fill-slate-950" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            </span>
          </div>
        </div>

        {/* Nav Icons */}
        <nav className="flex flex-col items-center gap-1 pt-4 flex-1">
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.label}
              onClick={() => setActiveNav(i)}
              title={item.label}
              className={`
                group relative w-10 h-10 rounded-lg flex items-center justify-center
                transition-all duration-200
                ${activeNav === i
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/60'
                }
              `}
            >
              {/* Active indicator */}
              {activeNav === i && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-sky-400 rounded-r-full" />
              )}
              {/* Incident dot on Incidents nav */}
              {item.label === 'Incidents' && anomalyActive && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500">
                  <span className="absolute inset-0 rounded-full bg-red-500 animate-ping" />
                </span>
              )}
              <item.icon size={18} />
              {/* Tooltip */}
              <span className="absolute left-12 px-2 py-1 bg-slate-800 text-slate-200 text-xs
                rounded-md whitespace-nowrap opacity-0 pointer-events-none
                group-hover:opacity-100 transition-opacity duration-150
                border border-slate-700 z-50">
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        {/* Settings */}
        <div className="flex flex-col items-center gap-1 pb-4">
          <button
            title="Settings"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600
              hover:text-slate-300 hover:bg-slate-800/60 transition-all duration-200"
          >
            <Settings size={18} />
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────── */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* ── Header Bar ── */}
        <header
          className={`
            flex items-center justify-between h-16 px-6 border-b backdrop-blur-sm flex-shrink-0 z-10
            transition-colors duration-700
            ${anomalyActive
              ? 'bg-red-950/30 border-red-900/40'
              : 'bg-slate-900/60 border-slate-800/60'
            }
          `}
        >
          {/* Title */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Radio
                size={14}
                className={`animate-pulse transition-colors duration-700 ${anomalyActive ? 'text-red-400' : 'text-sky-400'}`}
              />
              <span className={`text-xs font-mono tracking-widest uppercase transition-colors duration-700 ${anomalyActive ? 'text-red-400' : 'text-sky-400'}`}>
                {anomalyActive ? 'Incident Active' : 'Live System Monitor'}
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <h1
              className="text-xl font-bold tracking-wide uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Microservices{' '}
              <span className={`text-transparent bg-clip-text bg-gradient-to-r transition-all duration-700 ${
                anomalyActive
                  ? 'from-red-400 to-orange-400'
                  : 'from-sky-400 to-cyan-300'
              }`}>
                Topology
              </span>
            </h1>
          </div>

          {/* Stats + Badge */}
          <div className="flex items-center gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-end">
                <span className={`text-sm font-bold font-mono transition-colors duration-500 ${stat.color}`}>
                  {stat.value}
                </span>
                <span className="text-[10px] text-slate-500 tracking-wide uppercase">
                  {stat.label}
                </span>
              </div>
            ))}

            {/* Agent Status Badge */}
            <div className={`
              flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-500
              ${anomalyActive
                ? 'bg-amber-950/60 border-amber-700/60'
                : 'bg-slate-800/80 border-slate-700/60'
              }
            `}>
              <span className="relative flex h-1.5 w-1.5">
                <span className={`
                  animate-ping absolute inline-flex h-full w-full rounded-full opacity-75
                  ${anomalyActive ? 'bg-amber-400' : 'bg-emerald-400'}
                `} />
                <span className={`
                  relative inline-flex rounded-full h-1.5 w-1.5
                  ${anomalyActive ? 'bg-amber-400' : 'bg-emerald-400'}
                `} />
              </span>
              <span className={`text-[11px] font-mono tracking-wide transition-colors duration-500 ${anomalyActive ? 'text-amber-300' : 'text-slate-300'}`}>
                {anomalyActive ? 'AGENT ANALYZING...' : 'AGENT IDLE'}
              </span>
            </div>
          </div>
        </header>

        {/* ── Canvas ── */}
        <main className="flex-1 overflow-hidden relative">

          {/* Ambient background glow — shifts red on anomaly */}
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-1000"
            style={{
              backgroundImage: anomalyActive
                ? 'radial-gradient(ellipse 50% 40% at 60% 55%, rgba(239,68,68,0.07) 0%, transparent 70%)'
                : 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(14,165,233,0.04) 0%, transparent 70%)',
            }}
          />

          {/* Corner brackets */}
          <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-slate-700/50 rounded-tl-sm pointer-events-none z-10" />
          <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-slate-700/50 rounded-tr-sm pointer-events-none z-10" />
          <div className="absolute bottom-10 left-4 w-8 h-8 border-b-2 border-l-2 border-slate-700/50 rounded-bl-sm pointer-events-none z-10" />
          <div className="absolute bottom-10 right-4 w-8 h-8 border-b-2 border-r-2 border-slate-700/50 rounded-br-sm pointer-events-none z-10" />

          {/* Topology Canvas */}
          <TopologyCanvas onAnomalyChange={setAnomalyActive} />

          {/* Bottom Status Bar */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-6 py-2
            border-t border-slate-800/40 bg-slate-950/70 backdrop-blur-sm z-10">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                <span className={`w-1.5 h-1.5 rounded-full ${anomalyActive ? 'bg-emerald-500' : 'bg-emerald-500'}`} />
                {anomalyActive ? '2' : '4'} nodes healthy
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                {anomalyActive ? '2' : '0'} nodes down
              </span>
              {anomalyActive && (
                <span className="flex items-center gap-1.5 text-[11px] font-mono text-red-500 animate-pulse">
                  <AlertTriangle size={10} />
                  Circuit breaker OPEN · /api/checkout
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono text-slate-600 tracking-wider">
              CLUSTER: us-east-1 · REGION: prod-k8s-01 · BUILD: v2.4.1-rc3
            </span>
          </div>
        </main>
      </div>
    </div>
  );
}