'use client';

import dynamic from 'next/dynamic';
import {
  Activity, AlertTriangle, Bot, FileCode2,
  GitBranch, LayoutDashboard, Radio, Settings, Shield, Zap,
} from 'lucide-react';
import { useState } from 'react';

// ─────────────────────────────────────────────
//  Loading Skeletons  (shown while dynamic chunks load)
// ─────────────────────────────────────────────

/** Reusable shimmer line */
function SkeletonLine({ w = '100%', h = 12, delay = 0 }: { w?: string | number; h?: number; delay?: number }) {
  return (
    <div
      className="skeleton-line rounded"
      style={{ width: w, height: h, animationDelay: `${delay}ms` }}
    />
  );
}

/** Topology: node grid with connecting lines */
function TopologySkeleton() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-10 px-8 opacity-60">
      {/* Top node */}
      <div className="skeleton-block w-44 h-24 rounded-2xl" />
      {/* Middle row */}
      <div className="flex items-center gap-14">
        <div className="skeleton-block w-44 h-24 rounded-2xl stagger-1" />
        <div className="skeleton-block w-44 h-24 rounded-2xl stagger-2" />
        <div className="skeleton-block w-44 h-24 rounded-2xl stagger-3" />
      </div>
      {/* Bottom node */}
      <div className="skeleton-block w-44 h-24 rounded-2xl stagger-4" />
    </div>
  );
}

/** Live Logs: column headers + rows */
function LogsSkeleton() {
  return (
    <div className="flex flex-col h-full opacity-60">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-800/40">
        <SkeletonLine w={120} h={10} />
        <SkeletonLine w={60} h={10} delay={80} />
        <SkeletonLine w={40} h={10} delay={120} />
      </div>
      {/* Column headers */}
      <div className="flex items-center gap-4 px-5 py-2 border-b border-slate-800/30">
        {[65, 28, 150, 30, 60, 200].map((w, i) => (
          <SkeletonLine key={i} w={w} h={8} delay={i * 30} />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3 border-b border-slate-800/20">
          {[65, 28, 150, 30, 60, 200].map((w, j) => (
            <SkeletonLine key={j} w={w} h={10} delay={i * 20 + j * 15} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Incidents: banner + metrics + timeline */
function IncidentSkeleton() {
  return (
    <div className="flex flex-col h-full opacity-60">
      {/* Banner */}
      <div className="flex items-center gap-4 px-6 py-5 border-b border-slate-800/40">
        <div className="skeleton-block w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonLine w="40%" h={10} />
          <SkeletonLine w="70%" h={14} />
        </div>
        <SkeletonLine w={80} h={40} />
      </div>
      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3 p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-block h-20 rounded-xl" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </div>
      {/* Timeline */}
      <div className="px-6 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="skeleton-block w-6 h-6 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-1.5">
              <SkeletonLine w="55%" h={10} delay={i * 40} />
              <SkeletonLine w="80%" h={8}  delay={i * 40 + 20} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Agent: centred bot icon + analysis steps */
function AgentSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-10 px-8 opacity-60">
      <div className="skeleton-block w-20 h-20 rounded-2xl" />
      <div className="w-full max-w-lg space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800/40">
            <div className="skeleton-block w-5 h-5 rounded-full flex-shrink-0" style={{ animationDelay: `${i * 60}ms` }} />
            <SkeletonLine w="75%" h={10} delay={i * 60 + 30} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Patches: PR header + CI rows */
function PatchesSkeleton() {
  return (
    <div className="flex flex-col h-full opacity-60">
      {/* PR header */}
      <div className="flex items-center gap-4 px-6 py-5 border-b border-slate-800/40">
        <div className="skeleton-block w-11 h-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonLine w="30%" h={8} />
          <SkeletonLine w="65%" h={13} />
          <SkeletonLine w="50%" h={8} />
        </div>
      </div>
      {/* CI checks */}
      <div className="p-5 space-y-3">
        <div className="skeleton-block h-10 rounded-xl mb-1" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3 rounded-xl border border-slate-800/30">
            <div className="skeleton-block w-8 h-8 rounded-lg flex-shrink-0" style={{ animationDelay: `${i * 50}ms` }} />
            <div className="flex-1 space-y-1.5">
              <SkeletonLine w="40%" h={10} delay={i * 50} />
              <SkeletonLine w="65%" h={8}  delay={i * 50 + 20} />
            </div>
            <SkeletonLine w={60} h={20} delay={i * 50 + 40} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Security skeleton */
function SecuritySkeleton() {
  return (
    <div className="flex flex-col h-full opacity-60">
      <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-800/40">
        <SkeletonLine w={200} h={10} />
        <SkeletonLine w={100} h={24} delay={60} />
      </div>
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="skeleton-block h-32 rounded-2xl" />
          <div className="col-span-2 grid grid-cols-2 grid-rows-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-block h-14 rounded-xl" style={{ animationDelay: `${i * 50}ms` }} />
            ))}
          </div>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton-block h-32 rounded-2xl" style={{ animationDelay: `${(i + 4) * 60}ms` }} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Dynamic Imports — SSR disabled
// ─────────────────────────────────────────────
const TopologyCanvas = dynamic(() => import('./components/TopologyCanvas'), {
  ssr: false,
  loading: () => <TopologySkeleton />,
});
const LiveLogsPanel = dynamic(() => import('./components/LiveLogsPanel'), {
  ssr: false,
  loading: () => <LogsSkeleton />,
});
const AgentPanel = dynamic(() => import('./components/AgentPanel'), {
  ssr: false,
  loading: () => <AgentSkeleton />,
});
const IncidentPanel = dynamic(() => import('./components/IncidentPanel'), {
  ssr: false,
  loading: () => <IncidentSkeleton />,
});
const PatchesPanel = dynamic(() => import('./components/PatchesPanel'), {
  ssr: false,
  loading: () => <PatchesSkeleton />,
});
const SecurityPanel = dynamic(() => import('./components/SecurityPanel'), {
  ssr: false,
  loading: () => <SecuritySkeleton />,
});

// ─────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Topology'  },
  { icon: Activity,        label: 'Live Logs' },
  { icon: AlertTriangle,   label: 'Incidents' },
  { icon: Bot,             label: 'AI Agent'  },
  { icon: GitBranch,       label: 'Patches'   },
  { icon: Shield,          label: 'Security'  },
] as const;

const PANEL_TITLES: Record<number, string> = {
  0: 'Microservices Topology',
  1: 'Live API Logs',
  2: 'Incident Manager',
  3: 'AI Debug Agent',
  4: 'Patch Manager',
  5: 'Security Audit',
};

const HEALTHY_STATS = [
  { label: 'Services Online', value: '4 / 4',  color: 'text-emerald-400' },
  { label: 'Error Rate',      value: '0.1%',    color: 'text-emerald-400' },
  { label: 'Avg Latency',     value: '30ms',    color: 'text-sky-400'     },
  { label: 'Throughput',      value: '1.37k/s', color: 'text-sky-400'     },
];

const ANOMALY_STATS = [
  { label: 'Services Online', value: '2 / 4',  color: 'text-red-400'   },
  { label: 'Error Rate',      value: '38.7%',   color: 'text-red-400'   },
  { label: 'Avg Latency',     value: '1.3s',    color: 'text-amber-400' },
  { label: 'Throughput',      value: '210/s',   color: 'text-amber-400' },
];

// ─────────────────────────────────────────────
//  Page
// ─────────────────────────────────────────────
export default function DashboardPage() {
  const [activeNav,     setActiveNav]     = useState(0);
  const [anomalyActive, setAnomalyActive] = useState(false);

  const stats = anomalyActive ? ANOMALY_STATS : HEALTHY_STATS;

  // ── Panel router ─────────────────────────
  const renderPanel = () => {
    switch (activeNav) {
      case 0:  return <TopologyCanvas  onAnomalyChange={setAnomalyActive} />;
      case 1:  return <LiveLogsPanel   anomalyActive={anomalyActive} />;
      case 2:  return <IncidentPanel   anomalyActive={anomalyActive} onNavigate={setActiveNav} />;
      case 3:  return <AgentPanel      anomalyActive={anomalyActive} />;
      case 4:  return <PatchesPanel    anomalyActive={anomalyActive} />;
      case 5:  return <SecurityPanel />;
      default: return null;
    }
  };

  // ── Render ───────────────────────────────
  return (
    <div className="flex h-screen w-full overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className="flex flex-col w-16 bg-slate-900/80 border-r border-slate-800/60 backdrop-blur-sm z-20 flex-shrink-0">

        {/* Logo */}
        <div className="flex items-center justify-center h-16 border-b border-slate-800/60">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center
              shadow-lg shadow-sky-500/30">
              <Zap size={16} className="text-slate-950 fill-slate-950" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            </span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex flex-col items-center gap-1 pt-4 flex-1">
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.label}
              onClick={() => setActiveNav(i)}
              title={item.label}
              className={`
                group relative w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200
                ${activeNav === i
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/60'
                }
              `}
            >
              {/* Active indicator bar — animates in */}
              {activeNav === i && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-sky-400 rounded-r-full"
                  style={{ animation: 'navIndicatorSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1) both' }}
                />
              )}

              {/* Incident alert dot */}
              {item.label === 'Incidents' && anomalyActive && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500">
                  <span className="absolute inset-0 rounded-full bg-red-500 animate-ping" />
                </span>
              )}

              {/* Agent activity dot */}
              {item.label === 'AI Agent' && anomalyActive && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400">
                  <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping" />
                </span>
              )}

              {/* Security preview dot — always shown, amber */}
              {item.label === 'Security' && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-500/60" />
              )}

              <item.icon size={18} />

              {/* Tooltip */}
              <span className="absolute left-12 px-2 py-1 bg-slate-800 text-slate-200 text-xs rounded-md
                whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity
                border border-slate-700 z-50">
                {item.label}
                {item.label === 'Security' && (
                  <span className="ml-1.5 text-amber-400 text-[9px] uppercase tracking-widest">Preview</span>
                )}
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

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Header */}
        <header className={`
          flex items-center justify-between h-16 px-6 border-b backdrop-blur-sm flex-shrink-0 z-10
          transition-colors duration-700
          ${anomalyActive
            ? 'bg-red-950/30 border-red-900/40'
            : activeNav === 5
            ? 'bg-amber-950/15 border-amber-900/25'
            : 'bg-slate-900/60 border-slate-800/60'
          }
        `}>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Radio
                size={14}
                className={`animate-pulse transition-colors duration-700 ${
                  anomalyActive ? 'text-red-400' : activeNav === 5 ? 'text-amber-400' : 'text-sky-400'
                }`}
              />
              <span className={`text-xs font-mono tracking-widest uppercase transition-colors duration-700 ${
                anomalyActive ? 'text-red-400' : activeNav === 5 ? 'text-amber-400' : 'text-sky-400'
              }`}>
                {anomalyActive ? 'Incident Active' : activeNav === 5 ? 'Preview Mode' : 'Live System Monitor'}
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <h1 className="text-xl font-bold tracking-wide uppercase" style={{ fontFamily: 'var(--font-display)' }}>
              {PANEL_TITLES[activeNav]?.split(' ').slice(0, -1).join(' ')}{' '}
              <span className={`text-transparent bg-clip-text bg-gradient-to-r transition-all duration-700 ${
                anomalyActive
                  ? 'from-red-400 to-orange-400'
                  : activeNav === 5
                  ? 'from-amber-400 to-orange-300'
                  : 'from-sky-400 to-cyan-300'
              }`}>
                {PANEL_TITLES[activeNav]?.split(' ').slice(-1)[0]}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-6">
            {stats.map(stat => (
              <div key={stat.label} className="flex flex-col items-end">
                <span className={`text-sm font-bold font-mono transition-colors duration-500 ${stat.color}`}>
                  {stat.value}
                </span>
                <span className="text-[10px] text-slate-500 tracking-wide uppercase">{stat.label}</span>
              </div>
            ))}

            {/* Agent / mode badge */}
            <div className={`
              flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-500
              ${anomalyActive
                ? 'bg-amber-950/60 border-amber-700/60'
                : activeNav === 5
                ? 'bg-amber-950/30 border-amber-800/40'
                : 'bg-slate-800/80 border-slate-700/60'
              }
            `}>
              <span className="relative flex h-1.5 w-1.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  anomalyActive ? 'bg-amber-400' : activeNav === 5 ? 'bg-amber-500' : 'bg-emerald-400'
                }`} />
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                  anomalyActive ? 'bg-amber-400' : activeNav === 5 ? 'bg-amber-500' : 'bg-emerald-400'
                }`} />
              </span>
              <span className={`text-[11px] font-mono tracking-wide transition-colors duration-500 ${
                anomalyActive ? 'text-amber-300' : activeNav === 5 ? 'text-amber-400' : 'text-slate-300'
              }`}>
                {anomalyActive ? 'AGENT ANALYZING...' : activeNav === 5 ? 'SECURITY PREVIEW' : 'AGENT IDLE'}
              </span>
            </div>
          </div>
        </header>

        {/* Panel area */}
        <main className="flex-1 overflow-hidden relative">

          {/* Ambient glow — adapts to active tab and anomaly state */}
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-1000"
            style={{
              backgroundImage: anomalyActive
                ? 'radial-gradient(ellipse 50% 40% at 60% 55%, rgba(239,68,68,0.05) 0%, transparent 70%)'
                : activeNav === 5
                ? 'radial-gradient(ellipse 55% 40% at 50% 50%, rgba(245,158,11,0.04) 0%, transparent 70%)'
                : 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(14,165,233,0.03) 0%, transparent 70%)',
            }}
          />

          {/* Corner brackets — topology only */}
          {activeNav === 0 && (
            <>
              <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-slate-700/50 rounded-tl-sm pointer-events-none z-10" />
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-slate-700/50 rounded-tr-sm pointer-events-none z-10" />
              <div className="absolute bottom-10 left-4 w-8 h-8 border-b-2 border-l-2 border-slate-700/50 rounded-bl-sm pointer-events-none z-10" />
              <div className="absolute bottom-10 right-4 w-8 h-8 border-b-2 border-r-2 border-slate-700/50 rounded-br-sm pointer-events-none z-10" />
            </>
          )}

          {/*
            ── KEY PANEL TRANSITION ──
            `key={activeNav}` causes this wrapper div to remount on each tab switch,
            re-triggering the .panel-enter animation (defined in globals.css).
            React already unmounts/remounts the panel components since they're different
            types per switch-case — the key here only controls the wrapper animation.
          */}
          <div
            key={activeNav}
            className="h-full w-full overflow-hidden panel-enter"
          >
            {renderPanel()}
          </div>

          {/* Bottom status bar — topology only */}
          {activeNav === 0 && (
            <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-6 py-2
              border-t border-slate-800/40 bg-slate-950/70 backdrop-blur-sm z-10">
              <div className="flex items-center gap-5">
                <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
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
          )}
        </main>
      </div>
    </div>
  );
}