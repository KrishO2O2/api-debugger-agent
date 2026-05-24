'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bot, Check, CheckCircle2, ChevronRight, Copy,
  GitBranch, GitCommit, Loader2, Sparkles, Terminal, TriangleAlert, Zap,
} from 'lucide-react';
import { MOCK_RCA } from '../../lib/mockData';

// ─────────────────────────────────────────────
//  Analysis steps
// ─────────────────────────────────────────────
const STEPS = [
  { label: 'Ingesting 20 API log entries...', ms: 2000 },
  { label: 'Correlating timestamps across /api/checkout requests...', ms: 2500 },
  { label: 'Anomaly pattern matched: repeated ETIMEDOUT on DB host pg-primary-01', ms: 1000 },
  { label: 'Tracing connection pool lifecycle in checkout service...', ms: 950 },
  { label: 'Identified missing finally{} clause — connections never released on error', ms: 850 },
  { label: 'Synthesizing code patch · confidence 97%...', ms: 700 },
];

// ─────────────────────────────────────────────
//  Diff data
// ─────────────────────────────────────────────
type DiffLineType = 'add' | 'remove' | 'context' | 'meta';
interface DiffEntry { type: DiffLineType; content: string; }

const DIFF_LINES: DiffEntry[] = [
  { type: 'meta',    content: '--- a/services/checkout/db/transactionManager.ts' },
  { type: 'meta',    content: '+++ b/services/checkout/db/transactionManager.ts' },
  { type: 'meta',    content: '@@ -1,13 +1,15 @@' },
  { type: 'context', content: 'async function processCheckout(cartId: string, userId: string) {' },
  { type: 'context', content: '  const client = await pool.connect();' },
  { type: 'context', content: '  try {' },
  { type: 'context', content: "    await client.query('BEGIN');" },
  { type: 'context', content: '    const order = await insertOrder(client, cartId, userId);' },
  { type: 'context', content: '    await deductInventory(client, order);' },
  { type: 'context', content: "    await client.query('COMMIT');" },
  { type: 'context', content: '    return order;' },
  { type: 'context', content: '  } catch (err) {' },
  { type: 'context', content: "    await client.query('ROLLBACK');" },
  { type: 'context', content: '    throw err;' },
  { type: 'remove',  content: '    // ❌ client.release() never called on error' },
  { type: 'remove',  content: '    // ❌ Pool size: DB_POOL_SIZE=5 (too low)' },
  { type: 'context', content: '  }' },
  { type: 'add',     content: '  } finally {' },
  { type: 'add',     content: '    // ✅ Connection ALWAYS released, even on error' },
  { type: 'add',     content: '    client.release();' },
  { type: 'add',     content: '  }' },
  { type: 'add',     content: '  // ✅ Set DB_POOL_SIZE=20 in environment config' },
  { type: 'context', content: '}' },
];

// ─────────────────────────────────────────────
//  Diff line
// ─────────────────────────────────────────────
function DiffLine({ entry }: { entry: DiffEntry }) {
  const cfg = {
    add:     { wrap: 'bg-emerald-950/60 border-l-2 border-emerald-500', prefix: '+', text: 'text-emerald-300', pfx: 'text-emerald-600' },
    remove:  { wrap: 'bg-red-950/60 border-l-2 border-red-500',         prefix: '-', text: 'text-red-300',     pfx: 'text-red-600'     },
    context: { wrap: 'border-l-2 border-transparent',                   prefix: ' ', text: 'text-slate-500',   pfx: 'text-slate-700'   },
    meta:    { wrap: 'bg-sky-950/30 border-l-2 border-sky-700',         prefix: ' ', text: 'text-sky-500',     pfx: 'text-sky-700'     },
  }[entry.type];

  return (
    <div className={`flex items-start font-mono text-[11px] px-2 py-[2px] ${cfg.wrap}`}>
      <span className={`w-4 flex-shrink-0 select-none ${cfg.pfx}`}>{cfg.prefix}</span>
      <span className={`${cfg.text} leading-5 whitespace-pre`}>{entry.content}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Circular confidence gauge
// ─────────────────────────────────────────────
function ConfidenceGauge({ score }: { score: number }) {
  const r    = 32;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      <svg width="80" height="80" className="-rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#1e293b" strokeWidth="6" />
        <circle cx="40" cy="40" r={r} fill="none" stroke="#10b981" strokeWidth="6"
          strokeDasharray={`${fill} ${circ - fill}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1.2s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-lg font-bold font-mono text-emerald-400 leading-none">{score}</span>
        <span className="text-[9px] text-slate-600 font-mono">%</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Main
// ─────────────────────────────────────────────
export default function AgentPanel({ anomalyActive }: { anomalyActive: boolean }) {
  const [stepIdx,    setStepIdx]    = useState(-1);
  const [complete,   setComplete]   = useState(false);
  const [committed,  setCommitted]  = useState(false);
  const [copied,     setCopied]     = useState(false);
  
  const startedRef = useRef(false);
  const timerIds = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Kick off analysis when anomaly fires
  useEffect(() => {
    if (anomalyActive && !startedRef.current) {
      startedRef.current = true;
      setStepIdx(0);
      setComplete(false);
      setCommitted(false);

      let s = 0;
      const tick = () => {
        if (s < STEPS.length) {
          setStepIdx(s);
          const id = setTimeout(() => { s++; tick(); }, STEPS[s]?.ms ?? 3200);
          timerIds.current.push(id);
        } else {
          setComplete(true);
        }
      };
      timerIds.current.push(setTimeout(tick, 1900));
    }
    
    if (!anomalyActive) {
      startedRef.current = false;
      timerIds.current.forEach(clearTimeout);
      timerIds.current = [];
      setStepIdx(-1);
      setComplete(false);
      setCommitted(false);
    }

    return () => {
      timerIds.current.forEach(clearTimeout);
      timerIds.current = [];
      startedRef.current = false; // CRITICAL: Allows timers to restart in Strict Mode
    };
  }, [anomalyActive]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(MOCK_RCA.proposedFix.commitMessage).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Idle ──────────────────────────────────
  if (!anomalyActive && !complete) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-8 text-center px-8">
        <div className="relative">
          <div className="w-24 h-24 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-center
            shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <Bot size={42} className="text-slate-700" />
          </div>
          {/* Corner brackets */}
          {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map(corner => (
            <div key={corner} className={`absolute w-4 h-4 border-slate-700 ${
              corner === 'top-left'     ? '-top-2 -left-2 border-t border-l rounded-tl'     :
              corner === 'top-right'    ? '-top-2 -right-2 border-t border-r rounded-tr'    :
              corner === 'bottom-left'  ? '-bottom-2 -left-2 border-b border-l rounded-bl'  :
                                         '-bottom-2 -right-2 border-b border-r rounded-br'
            }`} />
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-slate-500 text-sm font-semibold tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-display)' }}>
            Agent Idle
          </p>
          <p className="text-slate-700 text-xs font-mono leading-relaxed max-w-xs">
            Monitoring 4 services across us-east-1.<br />
            Trigger an anomaly on the Topology tab to begin analysis.
          </p>
        </div>

        <div className="flex items-center gap-4 px-5 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60">
          {[
            { label: 'Error Rate', value: '0.1%',  color: 'text-emerald-400' },
            { label: 'Services',   value: '4 / 4',  color: 'text-sky-400'     },
            { label: 'Incidents',  value: '0 open', color: 'text-slate-400'   },
          ].map(m => (
            <div key={m.label} className="flex flex-col items-center gap-0.5">
              <span className={`text-sm font-mono font-bold ${m.color}`}>{m.value}</span>
              <span className="text-[9px] font-mono text-slate-700 uppercase tracking-widest">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Analyzing ─────────────────────────────
  if (!complete) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-10 px-8">
        {/* Pulsing bot icon */}
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl border border-sky-500/40 animate-ping scale-110" />
          <div className="absolute inset-0 rounded-2xl border border-sky-500/20 animate-ping scale-125"
            style={{ animationDelay: '0.3s' }} />
          <div className="w-20 h-20 rounded-2xl bg-sky-500/10 border border-sky-500/40 flex items-center justify-center
            shadow-[0_0_30px_rgba(14,165,233,0.15)]">
            <Bot size={36} className="text-sky-400" />
          </div>
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center
            shadow-[0_0_12px_rgba(245,158,11,0.5)]">
            <Loader2 size={13} className="text-white animate-spin" />
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-sky-400 text-sm font-bold tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-display)' }}>
            Autonomous Analysis Running
          </p>
          <p className="text-slate-600 text-xs font-mono">AI agent performing root cause detection...</p>
        </div>

        {/* Step list */}
        <div className="w-full max-w-lg space-y-2">
          {STEPS.map((step, i) => {
            const done   = i < stepIdx;
            const active = i === stepIdx;
            return (
              <div key={i} className={`
                flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-500
                ${done   ? 'bg-emerald-950/30 border-emerald-900/40 opacity-70' :
                  active ? 'bg-sky-950/50 border-sky-500/40 shadow-[0_0_16px_rgba(14,165,233,0.08)]' :
                           'bg-transparent border-transparent opacity-20'
                }
              `}>
                <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  {done   ? <CheckCircle2 size={15} className="text-emerald-400" /> :
                   active ? <Loader2 size={15} className="text-sky-400 animate-spin" /> :
                   <div className="w-3 h-3 rounded-full border border-slate-700" />}
                </div>
                <span className={`text-xs font-mono leading-relaxed ${
                  done ? 'text-emerald-500' : active ? 'text-sky-300' : 'text-slate-700'
                }`}>
                  {step.label}
                </span>
                {done && <Check size={11} className="ml-auto text-emerald-600 flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Results ───────────────────────────────
  const rca = MOCK_RCA;
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Results header bar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-emerald-900/40 bg-emerald-950/20 flex-shrink-0">
        <CheckCircle2 size={14} className="text-emerald-400" />
        <span className="text-[11px] font-mono text-emerald-400 tracking-widest uppercase">Analysis Complete</span>
        <span className="text-slate-700 text-xs">·</span>
        <span className="text-[11px] font-mono text-slate-500">Root cause identified in 6.95s</span>
        <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <Sparkles size={10} className="text-emerald-400" />
          <span className="text-[11px] font-mono text-emerald-400 font-semibold">{rca.confidenceScore}% confidence</span>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-5">

          {/* Overview grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <p className="text-[9px] font-mono text-slate-600 uppercase tracking-widest mb-2">Incident Summary</p>
              <p className="text-slate-300 text-[11px] font-mono leading-relaxed">{rca.summary}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/60 flex items-center gap-4">
              <ConfidenceGauge score={rca.confidenceScore} />
              <div>
                <p className="text-[9px] font-mono text-slate-600 uppercase tracking-widest mb-1">Confidence</p>
                <p className="text-emerald-400 text-xs font-mono font-bold">Very High</p>
                <p className="text-slate-600 text-[10px] font-mono mt-0.5">Claude analysis</p>
              </div>
            </div>
          </div>

          {/* Failure path */}
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-950/25 border border-red-900/40">
            <TriangleAlert size={13} className="text-red-400 flex-shrink-0" />
            <span className="text-[10px] font-mono text-red-600 uppercase tracking-widest mr-2">Failure Path</span>
            {rca.affectedService.split('→').map((s, i, arr) => (
              <span key={i} className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-red-950/60 border border-red-900/50 text-[11px] font-mono text-red-300">
                  {s.trim()}
                </span>
                {i < arr.length - 1 && <ChevronRight size={12} className="text-red-700" />}
              </span>
            ))}
          </div>

          {/* Root cause */}
          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-900/30">
            <div className="flex items-center gap-2 mb-2.5">
              <Zap size={12} className="text-amber-400" />
              <p className="text-[9px] font-mono text-amber-600 uppercase tracking-widest">Root Cause</p>
            </div>
            <p className="text-amber-200/80 text-[11px] font-mono leading-relaxed">{rca.rootCause}</p>
          </div>

          {/* Section divider */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest px-3">Proposed Code Fix</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          {/* Code diff viewer */}
          <div className="rounded-xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/60">
              <div className="flex items-center gap-2.5">
                <Terminal size={12} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400">{rca.proposedFix.filename}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-red-500">−2 lines</span>
                <span className="text-[10px] font-mono text-emerald-500">+5 lines</span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/60
                    text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-all text-[10px] font-mono"
                >
                  {copied
                    ? <><Check size={10} className="text-emerald-400" /> Copied</>
                    : <><Copy size={10} /> Copy diff</>
                  }
                </button>
              </div>
            </div>

            <div className="bg-[#090e18] overflow-x-auto">
              <div className="min-w-max">
                {DIFF_LINES.map((entry, i) => <DiffLine key={i} entry={entry} />)}
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-900/60 border-t border-slate-800/40">
              <p className="text-[10px] font-mono text-slate-500 leading-relaxed">
                <span className="text-slate-400 font-semibold">Fix: </span>
                {rca.proposedFix.description}
              </p>
            </div>
          </div>

          {/* Commit message */}
          <div className="rounded-xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/60">
              <GitCommit size={12} className="text-slate-600" />
              <span className="text-[11px] font-mono text-slate-400">Proposed commit message</span>
              <div className="ml-auto flex items-center gap-1.5">
                <GitBranch size={10} className="text-slate-600" />
                <span className="text-[10px] font-mono text-slate-600">fix/checkout-db-pool</span>
              </div>
            </div>
            <div className="px-4 py-3 bg-[#090e18]">
              <pre className="text-[11px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap">
                {rca.proposedFix.commitMessage}
              </pre>
            </div>
          </div>

          {/* Apply / PR button */}
          {!committed ? (
            <button
              onClick={() => setCommitted(true)}
              className="
                relative w-full py-4 rounded-xl font-mono font-bold text-sm tracking-wide
                bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400
                text-white border border-emerald-500/80
                shadow-lg shadow-emerald-950/60 hover:shadow-emerald-800/60
                flex items-center justify-center gap-2.5
                transition-all duration-200 overflow-hidden group
              "
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
              <GitBranch size={16} />
              Apply Fix &amp; Open Pull Request
            </button>
          ) : (
            <div className="
              w-full py-4 rounded-xl font-mono font-semibold text-sm tracking-wide
              bg-emerald-950/40 border border-emerald-800/60 text-emerald-400
              flex items-center justify-center gap-2.5
              animate-in fade-in slide-in-from-bottom-1 duration-500
            ">
              <CheckCircle2 size={16} />
              <span>PR #2847 opened on</span>
              <span className="text-emerald-300 font-bold">fix/checkout-db-pool</span>
              <span className="text-emerald-600">· Awaiting review</span>
            </div>
          )}

          <div className="h-4" />
        </div>
      </div>
    </div>
  );
}