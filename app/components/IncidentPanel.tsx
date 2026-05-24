'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock,
  Database,
  GitPullRequest,
  Radio,
  ShoppingCart,
  Siren,
  UserCheck,
  Zap,
} from 'lucide-react';

// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────
type TimelineEventKind =
  | 'first-failure'
  | 'retry-fail'
  | 'pool-exhausted'
  | 'deadlock'
  | 'circuit-open'
  | 'agent-triggered'
  | 'agent-done'
  | 'acknowledged'
  | 'pr-opened';

interface TimelineEvent {
  id: string;
  kind: TimelineEventKind;
  label: string;
  detail: string;
  offsetMs: number; // ms before "now" the event occurred
}

// ─────────────────────────────────────────────
//  Static event data (mirrors the MOCK_LOGS failure cluster)
// ─────────────────────────────────────────────
const BASE_EVENTS: TimelineEvent[] = [
  {
    id: 'e1',
    kind: 'first-failure',
    label: 'First 500 on /api/checkout',
    detail: 'ETIMEDOUT after 4000ms — pg-primary-01 unreachable',
    offsetMs: 60000 * 5,
  },
  {
    id: 'e2',
    kind: 'retry-fail',
    label: 'Retry #1 failed',
    detail: 'DB connection timeout — Query: BEGIN TRANSACTION',
    offsetMs: 60000 * 4.5,
  },
  {
    id: 'e3',
    kind: 'pool-exhausted',
    label: 'Connection pool exhausted',
    detail: 'Max retries exceeded — pool 0/20 available · cartId=crt_0091',
    offsetMs: 60000 * 4,
  },
  {
    id: 'e4',
    kind: 'deadlock',
    label: 'Deadlock on table `orders`',
    detail: 'Transaction rolled back · userId=usr_9102 · pg-primary-01',
    offsetMs: 60000 * 3,
  },
  {
    id: 'e5',
    kind: 'circuit-open',
    label: 'Circuit breaker OPEN',
    detail: 'All upstream DB connections dead — cascading failure risk',
    offsetMs: 60000 * 2,
  },
  {
    id: 'e6',
    kind: 'agent-triggered',
    label: 'AI Agent triggered',
    detail: 'Autonomous root-cause analysis started',
    offsetMs: 60000 * 1.9,
  },
  {
    id: 'e7',
    kind: 'agent-done',
    label: 'Root cause identified',
    detail: 'Missing finally{} in transactionManager.ts — confidence 97%',
    offsetMs: 60000 * 1,
  },
];

// ─────────────────────────────────────────────
//  Visual config per event kind
// ─────────────────────────────────────────────
const KIND_CFG: Record<
  TimelineEventKind,
  { dot: string; line: string; label: string; icon: React.ElementType; pulse?: boolean }
> = {
  'first-failure':   { dot: 'bg-red-500',     line: 'bg-red-900/40',    label: 'text-red-400',    icon: AlertTriangle, pulse: true  },
  'retry-fail':      { dot: 'bg-red-500',     line: 'bg-red-900/40',    label: 'text-red-400',    icon: AlertTriangle              },
  'pool-exhausted':  { dot: 'bg-red-600',     line: 'bg-red-900/40',    label: 'text-red-400',    icon: Database,      pulse: true  },
  'deadlock':        { dot: 'bg-rose-600',    line: 'bg-rose-900/40',   label: 'text-rose-400',   icon: CircleAlert,   pulse: true  },
  'circuit-open':    { dot: 'bg-orange-500',  line: 'bg-orange-900/40', label: 'text-orange-400', icon: Zap,           pulse: true  },
  'agent-triggered': { dot: 'bg-sky-500',     line: 'bg-sky-900/40',    label: 'text-sky-400',    icon: Bot                        },
  'agent-done':      { dot: 'bg-emerald-500', line: 'bg-emerald-900/40',label: 'text-emerald-400',icon: CheckCircle2               },
  'acknowledged':    { dot: 'bg-violet-500',  line: 'bg-violet-900/40', label: 'text-violet-400', icon: UserCheck                  },
  'pr-opened':       { dot: 'bg-emerald-500', line: 'bg-emerald-900/40',label: 'text-emerald-400',icon: GitPullRequest              },
};

// ─────────────────────────────────────────────
//  MTTR formatter  00:00:00
// ─────────────────────────────────────────────
function formatMTTR(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

// ─────────────────────────────────────────────
//  Metric chip
// ─────────────────────────────────────────────
function MetricChip({
  label, value, sub, danger,
}: {
  label: string; value: string; sub?: string; danger?: boolean;
}) {
  return (
    <div className={`
      flex flex-col gap-1 px-4 py-3 rounded-xl border transition-colors duration-500
      ${danger
        ? 'bg-red-950/30 border-red-900/50'
        : 'bg-slate-900/60 border-slate-800/60'
      }
    `}>
      <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">{label}</span>
      <span className={`text-lg font-mono font-bold leading-none tabular-nums ${danger ? 'text-red-400' : 'text-slate-200'}`}>
        {value}
      </span>
      {sub && <span className="text-[10px] font-mono text-slate-600">{sub}</span>}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Timeline event row
// ─────────────────────────────────────────────
function TimelineRow({
  event, isLast, now,
}: {
  event: TimelineEvent; isLast: boolean; now: number;
}) {
  const cfg    = KIND_CFG[event.kind];
  const Icon   = cfg.icon;
  const evTime = new Date(now - event.offsetMs);
  const ts     = evTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="flex gap-4 group">
      {/* Spine */}
      <div className="flex flex-col items-center flex-shrink-0 w-6">
        {/* Dot */}
        <div className={`relative w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.dot}`}
          style={{ boxShadow: `0 0 10px color-mix(in srgb, currentColor 30%, transparent)` }}
        >
          {cfg.pulse && (
            <div className={`absolute inset-0 rounded-full ${cfg.dot} animate-ping opacity-40`} />
          )}
          <Icon size={11} className="text-white relative z-10" />
        </div>
        {/* Connector line */}
        {!isLast && <div className={`w-px flex-1 mt-1 min-h-[28px] ${cfg.line}`} />}
      </div>

      {/* Content */}
      <div className={`flex-1 pb-5 ${isLast ? 'pb-0' : ''}`}>
        <div className="flex items-baseline gap-3 mb-1">
          <span className={`text-[11px] font-mono font-semibold ${cfg.label}`}>{event.label}</span>
          <span className="text-[10px] font-mono text-slate-700 ml-auto tabular-nums flex-shrink-0">{ts}</span>
        </div>
        <p className="text-[10px] font-mono text-slate-600 leading-relaxed">{event.detail}</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Blast-radius service pill
// ─────────────────────────────────────────────
function ServicePill({
  name, status,
}: {
  name: string; status: 'critical' | 'degraded' | 'healthy';
}) {
  const cfg = {
    critical: 'bg-red-950/50 border-red-800/60 text-red-400',
    degraded: 'bg-amber-950/50 border-amber-800/60 text-amber-400',
    healthy:  'bg-slate-900/60 border-slate-800/60 text-slate-500',
  }[status];

  const dot = {
    critical: 'bg-red-500',
    degraded: 'bg-amber-500',
    healthy:  'bg-emerald-500',
  }[status];

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-mono ${cfg}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot} ${status !== 'healthy' ? 'animate-pulse' : ''}`} />
      {name}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Main component
// ─────────────────────────────────────────────
interface IncidentPanelProps {
  anomalyActive: boolean;
  onNavigate: (tab: number) => void;
}

export default function IncidentPanel({ anomalyActive, onNavigate }: IncidentPanelProps) {
  // MTTR — starts when anomaly fires, ticks every second
  const [mttrSeconds, setMttrSeconds]     = useState(0);
  const [acknowledged, setAcknowledged]   = useState(false);
  const [escalated,    setEscalated]      = useState(false);
  const [prOpened,     setPrOpened]       = useState(false);
  const [visibleCount, setVisibleCount]   = useState(0); // animate timeline entries in

  const mttrRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const nowRef    = useRef(Date.now());
  const [now,     setNow] = useState(Date.now());

  // Build the dynamic events list (append ack/pr if user took action)
  const dynamicEvents: TimelineEvent[] = [
    ...BASE_EVENTS,
    ...(acknowledged ? [{
      id: 'e-ack', kind: 'acknowledged' as TimelineEventKind,
      label: 'Incident acknowledged',
      detail: 'On-call engineer confirmed — SLA clock started',
      offsetMs: 55000,
    }] : []),
    ...(prOpened ? [{
      id: 'e-pr', kind: 'pr-opened' as TimelineEventKind,
      label: 'PR #2847 opened',
      detail: 'fix/checkout-db-pool — AI-generated patch awaiting review',
      offsetMs: 10000,
    }] : []),
  ];

  // Timers
  useEffect(() => {
    if (anomalyActive) {
      // Incident was "5 minutes ago" at the point we start
      setMttrSeconds(60 * 5);
      setVisibleCount(0);
      setAcknowledged(false);
      setEscalated(false);
      setPrOpened(false);
      nowRef.current = Date.now();
      setNow(Date.now());

      // Tick MTTR
      mttrRef.current = setInterval(() => {
        setMttrSeconds(s => s + 1);
        setNow(Date.now());
      }, 1000);

      // Stagger timeline entries in
      dynamicEvents.forEach((_, i) => {
        setTimeout(() => setVisibleCount(i + 1), i * 120 + 200);
      });
    } else {
      if (mttrRef.current) clearInterval(mttrRef.current);
      setMttrSeconds(0);
      setVisibleCount(0);
    }
    return () => { if (mttrRef.current) clearInterval(mttrRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anomalyActive]);

  // ── Idle state ────────────────────────────
  if (!anomalyActive) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6">
        {/* Shield icon */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-center">
            <CheckCircle2 size={36} className="text-emerald-600" />
          </div>
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40
            flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-emerald-400 text-sm font-bold tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-display)' }}>
            All Systems Operational
          </p>
          <p className="text-slate-600 text-xs font-mono">No active incidents · 4 services healthy</p>
        </div>

        {/* Uptime strip */}
        <div className="flex items-center gap-5 px-6 py-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
          {[
            { label: 'Uptime',       value: '99.97%',  color: 'text-emerald-400' },
            { label: 'Last Incident', value: '14d ago', color: 'text-slate-400'   },
            { label: 'MTTR (avg)',    value: '4m 12s',  color: 'text-sky-400'     },
            { label: 'Open P0s',     value: '0',        color: 'text-emerald-400' },
          ].map(m => (
            <div key={m.label} className="flex flex-col items-center gap-0.5">
              <span className={`text-sm font-mono font-bold ${m.color}`}>{m.value}</span>
              <span className="text-[9px] font-mono text-slate-700 uppercase tracking-widest">{m.label}</span>
            </div>
          ))}
        </div>

        <p className="text-slate-700 text-[11px] font-mono">
          Trigger an anomaly on the Topology tab to see incident response.
        </p>
      </div>
    );
  }

  // ── Active incident ───────────────────────
  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Incident header banner ── */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-red-900/40 bg-red-950/25
        animate-in slide-in-from-top-1 duration-300">
        <div className="flex items-start justify-between gap-6">

          {/* Left: ID + severity */}
          <div className="flex items-center gap-4">
            {/* Pulsing siren icon */}
            <div className="relative w-12 h-12 rounded-xl bg-red-500/15 border border-red-500/40 flex items-center justify-center flex-shrink-0">
              <div className="absolute inset-0 rounded-xl border border-red-500/30 animate-ping" />
              <Siren size={22} className="text-red-400 relative z-10" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                {/* Severity badge */}
                <span className="px-2.5 py-0.5 rounded-md bg-red-500 text-white text-[10px] font-mono font-black
                  tracking-widest uppercase shadow-lg shadow-red-500/40">
                  P0 · CRITICAL
                </span>
                <span className="text-[11px] font-mono text-slate-500">INC-2024-0523</span>
                <span className="text-[10px] font-mono text-slate-700">·</span>
                <span className="text-[11px] font-mono text-slate-500">
                  Opened {new Date(now - 60000 * 5).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-red-200 text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                /api/checkout — PostgreSQL connection pool exhausted
              </p>
            </div>
          </div>

          {/* Right: MTTR clock */}
          <div className="flex-shrink-0 text-right">
            <div className="flex items-center gap-2 justify-end mb-1">
              <Clock size={11} className="text-red-500 animate-pulse" />
              <span className="text-[9px] font-mono text-red-600 uppercase tracking-widest">MTTR</span>
            </div>
            <div className="text-3xl font-mono font-black text-red-400 tabular-nums tracking-wider"
              style={{ textShadow: '0 0 20px rgba(239,68,68,0.4)' }}>
              {formatMTTR(mttrSeconds)}
            </div>
            <p className="text-[9px] font-mono text-red-700 mt-0.5 text-right">time to resolve</p>
          </div>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">

          {/* ── Metrics strip ── */}
          <div className="grid grid-cols-4 gap-3">
            <MetricChip label="Failed Requests" value="5"      sub="last 3 min"   danger />
            <MetricChip label="Avg Latency"     value="4.8s"   sub="baseline 67ms" danger />
            <MetricChip label="Error Rate"      value="38.7%"  sub="spike from 0.1%" danger />
            <MetricChip label="Users Affected"  value="~312"   sub="est. from cart sessions" />
          </div>

          {/* ── Blast radius ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Radio size={11} className="text-red-500 animate-pulse" />
              <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">Blast Radius</span>
              <div className="flex-1 h-px bg-slate-800/60 ml-1" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ServicePill name="Checkout Service" status="critical"  />
              <ChevronRight size={12} className="text-slate-700" />
              <ServicePill name="PostgreSQL Primary" status="critical" />
              <span className="text-slate-700 text-xs font-mono mx-1">·</span>
              <ServicePill name="Cart Service"    status="degraded" />
              <ServicePill name="Payment Service" status="degraded" />
              <ServicePill name="Frontend App"    status="healthy"  />
              <ServicePill name="Auth Service"    status="healthy"  />
            </div>
          </div>

          {/* ── Timeline ── */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock size={11} className="text-slate-600" />
              <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">Incident Timeline</span>
              <div className="flex-1 h-px bg-slate-800/60 ml-1" />
            </div>

            <div className="pl-1 pt-1">
              {dynamicEvents.slice(0, visibleCount).map((event, idx) => (
                <div
                  key={event.id}
                  style={{
                    animation: 'fadeSlideIn 0.35s ease forwards',
                    opacity: 0,
                  }}
                >
                  <TimelineRow
                    event={event}
                    isLast={idx === Math.min(visibleCount, dynamicEvents.length) - 1}
                    now={now}
                  />
                </div>
              ))}

              {/* "Now" cursor */}
              {visibleCount >= dynamicEvents.length && (
                <div className="flex gap-4 mt-1">
                  <div className="flex flex-col items-center w-6">
                    <div className="relative w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                    </div>
                  </div>
                  <div className="flex-1 pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] font-mono text-slate-500 italic">Monitoring…</span>
                      <span className="text-[10px] font-mono text-slate-700 ml-auto tabular-nums">
                        {new Date(now).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Quick-action toolbar ── */}
      <div className="flex-shrink-0 border-t border-slate-800/60 bg-slate-900/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center gap-3">

          {/* Acknowledge */}
          <button
            onClick={() => {
              setAcknowledged(true);
              setVisibleCount(v => v + 1);
            }}
            disabled={acknowledged}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-mono font-semibold
              border transition-all duration-200
              ${acknowledged
                ? 'bg-violet-950/40 border-violet-800/60 text-violet-400 opacity-80 cursor-default'
                : 'bg-violet-500/15 border-violet-500/40 text-violet-400 hover:bg-violet-500/25 hover:border-violet-500/70'
              }
            `}
          >
            <UserCheck size={13} />
            {acknowledged ? 'Acknowledged ✓' : 'Acknowledge'}
          </button>

          {/* Escalate */}
          <button
            onClick={() => setEscalated(e => !e)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-mono font-semibold
              border transition-all duration-200
              ${escalated
                ? 'bg-orange-950/40 border-orange-800/60 text-orange-400'
                : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:border-orange-700/60 hover:text-orange-400'
              }
            `}
          >
            <Siren size={13} className={escalated ? 'animate-pulse' : ''} />
            {escalated ? 'Escalated' : 'Escalate'}
          </button>

          <div className="flex-1" />

          {/* View AI Analysis */}
          <button
            onClick={() => onNavigate(3)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-mono font-semibold
              bg-sky-500/15 border border-sky-500/40 text-sky-400 hover:bg-sky-500/25
              hover:border-sky-500/70 transition-all duration-200"
          >
            <Bot size={13} />
            View AI Analysis
          </button>

          {/* Apply AI Fix → opens PR */}
          <button
            onClick={() => {
              setPrOpened(true);
              setVisibleCount(v => v + 1);
            }}
            disabled={prOpened}
            className={`
              relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-mono font-semibold
              border transition-all duration-200 overflow-hidden group
              ${prOpened
                ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-400 cursor-default'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 hover:border-emerald-500/70'
              }
            `}
          >
            {!prOpened && (
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent
                translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
            )}
            <GitPullRequest size={13} />
            {prOpened ? 'PR #2847 Opened ✓' : 'Apply AI Fix'}
          </button>

        </div>
      </div>

      {/* Animation keyframes */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}