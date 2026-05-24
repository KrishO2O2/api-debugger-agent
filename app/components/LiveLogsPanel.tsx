'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChevronDown, Terminal } from 'lucide-react';
import { MOCK_LOGS, type ApiLog } from '@/lib/mockData';

// ─────────────────────────────────────────────
//  Config
// ─────────────────────────────────────────────
const METHOD_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  GET:    { bg: 'bg-sky-500/15',    text: 'text-sky-400',    border: 'border-sky-500/30'    },
  POST:   { bg: 'bg-amber-500/15',  text: 'text-amber-400',  border: 'border-amber-500/30'  },
  PUT:    { bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30' },
  DELETE: { bg: 'bg-red-500/15',    text: 'text-red-400',    border: 'border-red-500/30'    },
};

type LogFilter = 'all' | 'errors' | 'success';

// ─────────────────────────────────────────────
//  Latency Bar
// ─────────────────────────────────────────────
function LatencyBar({ ms, isError }: { ms: number; isError: boolean }) {
  const pct = Math.min((ms / 5500) * 100, 100);
  const color = isError ? 'bg-red-500' : ms > 150 ? 'bg-amber-500/70' : 'bg-sky-500/60';
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`text-[10px] font-mono tabular-nums ${isError ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
        {ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`}
      </span>
      <div className="h-[3px] w-16 rounded-full bg-slate-800/80 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Log Row
// ─────────────────────────────────────────────
function LogRow({ log, idx }: { log: ApiLog; idx: number }) {
  const isError = log.status >= 400;
  const method  = METHOD_STYLE[log.method] ?? METHOD_STYLE.GET;
  const ts = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const statusColor =
    log.status >= 500 ? 'text-red-400' :
    log.status >= 400 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div
      className={`
        grid items-start px-5 py-2.5 border-b transition-all duration-200 group
        ${isError
          ? 'border-b-red-900/30 bg-red-950/25 border-l-2 border-l-red-500/70 hover:bg-red-950/40'
          : 'border-b-slate-800/30 hover:bg-slate-900/40 border-l-2 border-l-transparent'
        }
      `}
      style={{
        gridTemplateColumns: '6.5rem 2.8rem 15rem 3rem 6rem 1fr',
        animation: 'fadeSlideIn 0.3s ease forwards',
        animationDelay: `${idx * 25}ms`,
        opacity: 0,
      }}
    >
      <span className="text-[10px] font-mono text-slate-600 pt-0.5">{ts}</span>

      <span className={`
        inline-flex items-center justify-center w-9 h-5 rounded-md
        text-[9px] font-mono font-bold tracking-wider border
        ${method.bg} ${method.text} ${method.border}
      `}>
        {log.method}
      </span>

      <span className={`text-[11px] font-mono truncate pr-4 ${isError ? 'text-red-300 font-semibold' : 'text-slate-300'}`}>
        {log.endpoint}
      </span>

      <span className={`text-[11px] font-mono font-bold ${statusColor}`}>{log.status}</span>

      <LatencyBar ms={log.latencyMs} isError={isError} />

      <span className={`text-[10px] font-mono leading-relaxed transition-colors
        ${isError ? 'text-red-300/75 group-hover:text-red-200' : 'text-slate-600 group-hover:text-slate-500'}`}>
        {log.message}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Main
// ─────────────────────────────────────────────
export default function LiveLogsPanel({ anomalyActive }: { anomalyActive: boolean }) {
  const [visibleLogs, setVisibleLogs] = useState<ApiLog[]>([]);
  const [filter,      setFilter]      = useState<LogFilter>('all');
  const [autoScroll,  setAutoScroll]  = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stream logs in one-by-one on mount
  useEffect(() => {
    setVisibleLogs([]);
    let i = 0;
    streamRef.current = setInterval(() => {
      if (i < MOCK_LOGS.length) {
        setVisibleLogs(prev => [...prev, MOCK_LOGS[i]]);
        i++;
      } else {
        clearInterval(streamRef.current!);
      }
    }, 140);
    return () => { if (streamRef.current) clearInterval(streamRef.current); };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleLogs, autoScroll]);

  // Switch to errors view when anomaly fires
  useEffect(() => {
    if (anomalyActive) setFilter('errors');
  }, [anomalyActive]);

  const errorCount = visibleLogs.filter(l => l?.status >= 400).length;
  const filtered   = visibleLogs.filter(log =>
    filter === 'errors'  ? log.status >= 400 :
    filter === 'success' ? log.status  < 400 : true
  );

  const maxLatency = visibleLogs.length > 0 
  ? Math.max(...visibleLogs.map(l => l?.latencyMs ?? 0)) 
  : 0;

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-hidden">
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800/60 flex-shrink-0 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <Terminal size={13} className="text-sky-400" />
          <span className="text-[11px] font-mono text-sky-400 tracking-widest uppercase">API Request Log</span>
          <span className="text-slate-700">·</span>
          <span className="text-[11px] font-mono text-slate-500">{visibleLogs.length} entries</span>
          {/* Live dot */}
          <span className="flex items-center gap-1.5 ml-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-400" />
            </span>
            <span className="text-[10px] font-mono text-sky-600 tracking-widest">LIVE</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter pills */}
          {(['all', 'success', 'errors'] as LogFilter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`
                px-3 py-1 rounded-lg text-[10px] font-mono tracking-wide border transition-all duration-200
                ${filter === f
                  ? f === 'errors'
                    ? 'bg-red-500/20 border-red-500/50 text-red-400 shadow-sm shadow-red-900/30'
                    : f === 'success'
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-sky-500/20 border-sky-500/50 text-sky-400'
                  : 'bg-transparent border-slate-800 text-slate-600 hover:border-slate-700 hover:text-slate-400'
                }
              `}
            >
              {f === 'errors' && errorCount > 0 ? `Errors (${errorCount})` : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}

          {/* Auto-scroll toggle */}
          <button
            onClick={() => setAutoScroll(p => !p)}
            className={`
              flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono transition-all
              ${autoScroll
                ? 'border-slate-700 text-slate-400 bg-slate-800/60'
                : 'border-slate-800 text-slate-600 hover:border-slate-700'
              }
            `}
          >
            <ChevronDown size={10} className={autoScroll ? 'text-sky-400' : ''} />
            Auto
          </button>
        </div>
      </div>

      {/* ── Anomaly alert banner ── */}
      {anomalyActive && errorCount > 0 && (
        <div className="flex items-center gap-3 px-5 py-2.5 bg-red-950/50 border-b border-red-900/50 flex-shrink-0
          animate-in slide-in-from-top-1 duration-300">
          <AlertCircle size={13} className="text-red-400 flex-shrink-0 animate-pulse" />
          <span className="text-[11px] font-mono text-red-200">
            <span className="text-red-400 font-bold">{errorCount} CRITICAL errors</span>
            {' '}on{' '}
            <span className="text-red-300 font-semibold">/api/checkout</span>
            {' '}— DB connection pool exhausted on{' '}
            <span className="text-red-300">pg-primary-01</span>
          </span>
          <span className="ml-auto text-[10px] font-mono text-red-600 tracking-widest uppercase animate-pulse">
            ● Incident Open
          </span>
        </div>
      )}

      {/* ── Column headers ── */}
      <div
        className="grid px-5 py-2 border-b border-slate-800/40 bg-slate-900/30 flex-shrink-0"
        style={{ gridTemplateColumns: '6.5rem 2.8rem 15rem 3rem 6rem 1fr' }}
      >
        {['Time', 'Mtd', 'Endpoint', 'Status', 'Latency', 'Message'].map(h => (
          <span key={h} className="text-[9px] font-mono text-slate-700 uppercase tracking-widest select-none">{h}</span>
        ))}
      </div>

      {/* ── Log stream ── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onWheel={() => setAutoScroll(false)}
      >
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-700 text-xs font-mono">
            No logs match current filter
          </div>
        ) : (
          filtered.map((log, idx) => <LogRow key={log.id} log={log} idx={idx} />)
        )}
      </div>

      {/* ── Footer stats bar ── */}
      <div className="flex items-center justify-between px-5 py-2 border-t border-slate-800/40 bg-slate-900/40 flex-shrink-0">
        <span className="text-[10px] font-mono text-slate-600">
          Showing {filtered.length} of {visibleLogs.length} entries
        </span>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono text-emerald-600">
          <span className="text-[10px] font-mono text-emerald-600">
            {visibleLogs.filter(l => l && l.status < 400).length} success
          </span>
          <span className="text-[10px] font-mono text-red-600">
            {visibleLogs.filter(l => l && l.status >= 400).length} errors
          </span>
          </span>
          {maxLatency > 0 && (
            <span className="text-[10px] font-mono text-slate-700">
              p95: {maxLatency}ms
            </span>
          )}
        </div>
      </div>
    </div>
  );
}