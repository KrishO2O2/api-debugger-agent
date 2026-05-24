'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleDot,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  Layers,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  TestTube2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { MOCK_RCA } from '../../lib/mockData';

// ─────────────────────────────────────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────────────────────────────────────
type CiStatus = 'pending' | 'running' | 'passed' | 'failed' | 'skipped';
type DeployPhase = 'idle' | 'building' | 'deploying' | 'smoke-testing' | 'done' | 'failed';

interface CiCheck {
  id: string;
  name: string;
  detail: string;
  status: CiStatus;
  durationMs?: number;
  icon: React.ElementType;
}

interface Reviewer {
  initials: string;
  color: string;
  approved: boolean;
  name: string;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────────────────────────────────────
const INITIAL_CHECKS: CiCheck[] = [
  { id: 'lint',     name: 'ESLint / Prettier',       detail: 'Code style & type-check',          status: 'pending', icon: FileCode2   },
  { id: 'unit',     name: 'Unit Tests',               detail: 'Jest · 284 test suites',           status: 'pending', icon: TestTube2   },
  { id: 'int',      name: 'Integration Tests',        detail: 'Checkout → DB contract tests',     status: 'pending', icon: Layers      },
  { id: 'security', name: 'Security Scan',            detail: 'Snyk · dependency audit',          status: 'pending', icon: ShieldCheck },
  { id: 'build',    name: 'Docker Build',             detail: 'checkout-service:pr-2847',         status: 'pending', icon: Server      },
  { id: 'perf',     name: 'Performance Benchmark',   detail: 'k6 · p95 latency regression gate', status: 'pending', icon: Zap         },
];

const CHECK_DURATIONS = [1200, 2400, 1800, 1500, 2100, 1700]; // ms each check runs

const REVIEWERS: Reviewer[] = [
  { initials: 'SR', color: 'bg-violet-500',  approved: false, name: 'Sarah R. (Lead Eng)' },
  { initials: 'TK', color: 'bg-sky-500',     approved: false, name: 'Tom K. (SRE)'        },
  { initials: 'AI', color: 'bg-emerald-500', approved: true,  name: 'AI Agent (Auto)'     },
];

type DiffLineType = 'add' | 'remove' | 'context' | 'meta';
interface DiffEntry { type: DiffLineType; content: string; lineOld?: number; lineNew?: number; }

const DIFF_LINES: DiffEntry[] = [
  { type: 'meta',    content: '--- a/services/checkout/db/transactionManager.ts' },
  { type: 'meta',    content: '+++ b/services/checkout/db/transactionManager.ts' },
  { type: 'meta',    content: '@@ -1,16 +1,18 @@ async function processCheckout' },
  { type: 'context', content: 'async function processCheckout(cartId: string, userId: string) {', lineOld: 1,  lineNew: 1  },
  { type: 'context', content: '  const client = await pool.connect();',                            lineOld: 2,  lineNew: 2  },
  { type: 'context', content: '  try {',                                                            lineOld: 3,  lineNew: 3  },
  { type: 'context', content: "    await client.query('BEGIN');",                                  lineOld: 4,  lineNew: 4  },
  { type: 'context', content: '    const order = await insertOrder(client, cartId, userId);',      lineOld: 5,  lineNew: 5  },
  { type: 'context', content: '    await deductInventory(client, order);',                         lineOld: 6,  lineNew: 6  },
  { type: 'context', content: "    await client.query('COMMIT');",                                 lineOld: 7,  lineNew: 7  },
  { type: 'context', content: '    return order;',                                                 lineOld: 8,  lineNew: 8  },
  { type: 'context', content: '  } catch (err) {',                                                 lineOld: 9,  lineNew: 9  },
  { type: 'context', content: "    await client.query('ROLLBACK');",                               lineOld: 10, lineNew: 10 },
  { type: 'context', content: '    throw err;',                                                    lineOld: 11, lineNew: 11 },
  { type: 'remove',  content: '    // ❌ client.release() never called on error',                  lineOld: 12              },
  { type: 'remove',  content: '    // ❌ Pool size: DB_POOL_SIZE=5 (too low)',                     lineOld: 13              },
  { type: 'context', content: '  }',                                                               lineOld: 14, lineNew: 12 },
  { type: 'add',     content: '  } finally {',                                                                  lineNew: 13 },
  { type: 'add',     content: '    // ✅ Connection ALWAYS released, even on error',                             lineNew: 14 },
  { type: 'add',     content: '    client.release();',                                                          lineNew: 15 },
  { type: 'add',     content: '  }',                                                                            lineNew: 16 },
  { type: 'add',     content: '  // ✅ Set DB_POOL_SIZE=20 in environment config',                              lineNew: 17 },
  { type: 'context', content: '}',                                                                 lineOld: 15, lineNew: 18 },
];

const DEPLOY_STEPS: { phase: DeployPhase; label: string; detail: string; ms: number }[] = [
  { phase: 'building',      label: 'Building Docker image',          detail: 'checkout-service:pr-2847 · linux/amd64',           ms: 2800 },
  { phase: 'deploying',     label: 'Rolling deploy to staging',      detail: 'k8s · 3/3 pods healthy · us-east-1',               ms: 2200 },
  { phase: 'smoke-testing', label: 'Running smoke tests',            detail: '/api/checkout → 200 OK · latency 64ms ✓',          ms: 1600 },
  { phase: 'done',          label: 'Merge complete · prod updated',  detail: 'main@a3f8c1d · circuit breaker CLOSED · 0 errors', ms: 0    },
];

// ─────────────────────────────────────────────────────────────────────────────
//  Sub-components
// ─────────────────────────────────────────────────────────────────────────────

/** Horizontal status pill */
function StatusPill({ status }: { status: CiStatus }) {
  const cfg: Record<CiStatus, { bg: string; text: string; border: string; label: string }> = {
    pending:  { bg: 'bg-slate-800/60',    text: 'text-slate-500',   border: 'border-slate-700/40',   label: 'Queued'  },
    running:  { bg: 'bg-sky-950/60',      text: 'text-sky-400',     border: 'border-sky-700/60',     label: 'Running' },
    passed:   { bg: 'bg-emerald-950/60',  text: 'text-emerald-400', border: 'border-emerald-800/60', label: 'Passed'  },
    failed:   { bg: 'bg-red-950/60',      text: 'text-red-400',     border: 'border-red-800/60',     label: 'Failed'  },
    skipped:  { bg: 'bg-slate-800/40',    text: 'text-slate-600',   border: 'border-slate-700/30',   label: 'Skipped' },
  };
  const c = cfg[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold ${c.bg} ${c.text} ${c.border}`}>
      {status === 'running'  && <Loader2 size={9} className="animate-spin" />}
      {status === 'passed'   && <Check size={9} />}
      {status === 'failed'   && <X size={9} />}
      {status === 'pending'  && <Clock size={9} />}
      {c.label}
    </span>
  );
}

/** Single CI check row */
function CiRow({ check }: { check: CiCheck }) {
  const Icon = check.icon;
  return (
    <div className={`
      flex items-center gap-4 px-4 py-3 border-b border-slate-800/40 last:border-b-0
      transition-colors duration-300
      ${check.status === 'running' ? 'bg-sky-950/10' : ''}
      ${check.status === 'passed'  ? 'bg-emerald-950/10' : ''}
      ${check.status === 'failed'  ? 'bg-red-950/20' : ''}
    `}>
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors duration-300
        ${check.status === 'passed'  ? 'bg-emerald-500/15 text-emerald-400' :
          check.status === 'running' ? 'bg-sky-500/15 text-sky-400' :
          check.status === 'failed'  ? 'bg-red-500/15 text-red-400' :
                                       'bg-slate-800/60 text-slate-600'}
      `}>
        <Icon size={14} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[12px] font-mono font-semibold transition-colors duration-300 ${
          check.status === 'passed'  ? 'text-slate-300' :
          check.status === 'running' ? 'text-sky-300' :
          check.status === 'failed'  ? 'text-red-300' : 'text-slate-600'
        }`}>{check.name}</p>
        <p className="text-[10px] font-mono text-slate-700 mt-0.5 truncate">{check.detail}</p>
      </div>
      {check.durationMs && check.status === 'passed' && (
        <span className="text-[10px] font-mono text-slate-700 tabular-nums mr-2">
          {(check.durationMs / 1000).toFixed(1)}s
        </span>
      )}
      <StatusPill status={check.status} />
    </div>
  );
}

/** Inline diff line with line numbers */
function DiffLine({ entry, idx }: { entry: DiffEntry; idx: number }) {
  const cfg = {
    add:     { wrap: 'bg-emerald-950/50 hover:bg-emerald-950/70', num: 'text-emerald-800', pfx: 'text-emerald-700', text: 'text-emerald-300', bar: 'bg-emerald-500', prefix: '+' },
    remove:  { wrap: 'bg-red-950/50 hover:bg-red-950/70',         num: 'text-red-900',     pfx: 'text-red-800',     text: 'text-red-400',     bar: 'bg-red-500',     prefix: '-' },
    context: { wrap: 'hover:bg-slate-900/40',                      num: 'text-slate-700',   pfx: 'text-slate-800',   text: 'text-slate-500',   bar: 'transparent',    prefix: ' ' },
    meta:    { wrap: 'bg-sky-950/25 hover:bg-sky-950/40',          num: 'text-sky-900',     pfx: 'text-sky-800',     text: 'text-sky-500/80',  bar: 'bg-sky-700',     prefix: ' ' },
  }[entry.type];

  return (
    <div
      className={`flex items-stretch font-mono text-[11px] group transition-colors duration-100 ${cfg.wrap}`}
      style={{ animationDelay: `${idx * 18}ms` }}
    >
      {/* Left accent bar */}
      <div className={`w-[3px] flex-shrink-0 ${cfg.bar}`} />
      {/* Old line number */}
      <span className={`w-10 text-right pr-3 py-[3px] select-none flex-shrink-0 border-r border-slate-800/30 ${cfg.num} tabular-nums`}>
        {entry.lineOld ?? ''}
      </span>
      {/* New line number */}
      <span className={`w-10 text-right pr-3 py-[3px] select-none flex-shrink-0 border-r border-slate-800/30 ${cfg.num} tabular-nums`}>
        {entry.lineNew ?? ''}
      </span>
      {/* Prefix */}
      <span className={`w-6 text-center py-[3px] select-none flex-shrink-0 ${cfg.pfx} font-bold`}>{cfg.prefix}</span>
      {/* Code */}
      <span className={`flex-1 py-[3px] pr-4 whitespace-pre leading-5 ${cfg.text}`}>{entry.content}</span>
    </div>
  );
}

/** Reviewer avatar chip */
function ReviewerAvatar({ r }: { r: Reviewer }) {
  return (
    <div className="group relative flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800/60
      hover:border-slate-700/80 transition-all duration-200 cursor-default">
      <div className={`w-7 h-7 rounded-full ${r.color} flex items-center justify-center flex-shrink-0`}>
        <span className="text-[10px] font-mono font-black text-white">{r.initials}</span>
      </div>
      <div>
        <p className="text-[11px] font-mono text-slate-300 leading-none">{r.name}</p>
        <p className={`text-[9px] font-mono mt-0.5 ${r.approved ? 'text-emerald-400' : 'text-slate-600'}`}>
          {r.approved ? '✓ Approved' : 'Pending review'}
        </p>
      </div>
    </div>
  );
}

/** Deploy phase row */
function DeployRow({
  phase, label, detail, active, done, failed,
}: {
  phase: DeployPhase; label: string; detail: string;
  active: boolean; done: boolean; failed: boolean;
}) {
  const PHASE_ICONS: Record<string, React.ElementType> = {
    building: Server, deploying: Truck, 'smoke-testing': TestTube2, done: CheckCircle2,
  };
  const Icon = PHASE_ICONS[phase] ?? Loader2;

  return (
    <div className={`flex items-center gap-4 px-5 py-3.5 border-b border-slate-800/30 last:border-b-0 transition-all duration-500
      ${active  ? 'bg-sky-950/20' : ''}
      ${done    ? 'bg-emerald-950/15' : ''}
      ${failed  ? 'bg-red-950/20' : ''}
    `}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500
        ${active  ? 'bg-sky-500/15 text-sky-400' :
          done    ? 'bg-emerald-500/15 text-emerald-400' :
          failed  ? 'bg-red-500/15 text-red-400' :
                    'bg-slate-800/60 text-slate-700'}
      `}>
        {active ? <Loader2 size={16} className="animate-spin" /> : <Icon size={16} />}
      </div>
      <div className="flex-1">
        <p className={`text-[12px] font-mono font-semibold transition-colors duration-300 ${
          active ? 'text-sky-300' : done ? 'text-emerald-300' : failed ? 'text-red-300' : 'text-slate-700'
        }`}>{label}</p>
        <p className={`text-[10px] font-mono mt-0.5 transition-colors duration-300 ${
          active ? 'text-sky-700' : done ? 'text-emerald-700' : 'text-slate-800'
        }`}>{detail}</p>
      </div>
      <div className="flex-shrink-0">
        {done    && <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400"><Check size={11} /> Done</span>}
        {active  && <span className="flex items-center gap-1 text-[10px] font-mono text-sky-400"><Loader2 size={11} className="animate-spin" /> Running</span>}
        {failed  && <span className="flex items-center gap-1 text-[10px] font-mono text-red-400"><X size={11} /> Failed</span>}
        {!done && !active && !failed && <span className="text-[10px] font-mono text-slate-800">Queued</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
//  Main Component
// ─────────────────────────────────────────────────────────────────────────────
interface PatchesPanelProps {
  anomalyActive: boolean;
}

export default function PatchesPanel({ anomalyActive }: PatchesPanelProps) {
  const [checks,        setChecks]        = useState<CiCheck[]>(INITIAL_CHECKS);
  const [ciRunning,     setCiRunning]     = useState(false);
  const [ciComplete,    setCiComplete]    = useState(false);
  const [reviewers,     setReviewers]     = useState<Reviewer[]>(REVIEWERS);
  const [diffExpanded,  setDiffExpanded]  = useState(true);
  const [commitExpanded,setCommitExpanded]= useState(false);
  const [merged,        setMerged]        = useState(false);
  const [deployPhase,   setDeployPhase]   = useState<DeployPhase>('idle');
  const [deployIdx,     setDeployIdx]     = useState(-1);
  const [copied,        setCopied]        = useState(false);
  const [approvalCount, setApprovalCount] = useState(1); // AI pre-approved
  const [mergeConfirm,  setMergeConfirm]  = useState(false);
  
  const ciTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const startedRef = useRef(false);

  const rca = MOCK_RCA;
  const allChecksPassed = checks.every(c => c.status === 'passed');

  // ── Trigger CI when anomaly fires ──────────────────────────────────────────
  useEffect(() => {
    if (anomalyActive && !ciRunning && !ciComplete) {
      if (startedRef.current) return;
      startedRef.current = true;

      // Reset
      setChecks(INITIAL_CHECKS.map(c => ({ ...c, status: 'pending' })));
      setCiRunning(true);
      setCiComplete(false);
      setMerged(false);
      setDeployPhase('idle');
      setDeployIdx(-1);
      setMergeConfirm(false);
      setApprovalCount(1);
      setReviewers(REVIEWERS.map(r => ({ ...r, approved: r.initials === 'AI' })));
      ciTimersRef.current.forEach(clearTimeout);

      let accMs = 400;
      INITIAL_CHECKS.forEach((check, i) => {
        const startAt = accMs;
        const dur = CHECK_DURATIONS[i];
        accMs += dur + 100;

        // Mark running
        ciTimersRef.current.push(setTimeout(() => {
          setChecks(prev => prev.map(c => c.id === check.id ? { ...c, status: 'running' } : c));
        }, startAt));

        // Mark passed
        ciTimersRef.current.push(setTimeout(() => {
          setChecks(prev => prev.map(c => c.id === check.id ? { ...c, status: 'passed', durationMs: dur } : c));
          if (i === INITIAL_CHECKS.length - 1) {
            setCiRunning(false);
            setCiComplete(true);
          }
        }, startAt + dur));
      });
    }

    if (!anomalyActive) {
      startedRef.current = false;
      ciTimersRef.current.forEach(clearTimeout);
      setChecks(INITIAL_CHECKS.map(c => ({ ...c, status: 'pending' })));
      setCiRunning(false);
      setCiComplete(false);
      setMerged(false);
      setDeployPhase('idle');
      setDeployIdx(-1);
      setMergeConfirm(false);
      setApprovalCount(1);
      setReviewers(REVIEWERS.map(r => ({ ...r, approved: r.initials === 'AI' })));
    }

    return () => {
        ciTimersRef.current.forEach(clearTimeout);
        startedRef.current = false; // CRITICAL: Reset the gatekeeper
      };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [anomalyActive]);

  // ── Merge → deploy pipeline ─────────────────────────────────────────────
  const handleMerge = () => {
    if (!mergeConfirm) { setMergeConfirm(true); return; }
    setMergeConfirm(false);
    setMerged(true);
    setDeployIdx(0);
    setDeployPhase(DEPLOY_STEPS[0].phase);

    DEPLOY_STEPS.forEach((step, i) => {
      if (i === DEPLOY_STEPS.length - 1) return; // final step handled below
      let accMs = DEPLOY_STEPS.slice(0, i + 1).reduce((sum, s) => sum + s.ms, 0);
      setTimeout(() => {
        setDeployIdx(i + 1);
        setDeployPhase(DEPLOY_STEPS[i + 1].phase);
      }, accMs);
    });

    // Final done phase
    const totalMs = DEPLOY_STEPS.slice(0, -1).reduce((sum, s) => sum + s.ms, 0);
    setTimeout(() => {
      setDeployIdx(DEPLOY_STEPS.length - 1);
      setDeployPhase('done');
    }, totalMs);
  };

  const handleApprove = (initials: string) => {
    setReviewers(prev => prev.map(r =>
      r.initials === initials ? { ...r, approved: true } : r
    ));
    setApprovalCount(n => n + 1);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(rca.proposedFix.commitMessage).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const passedCount  = checks.filter(c => c.status === 'passed').length;
  const runningCheck = checks.find(c => c.status === 'running');

  // ── Idle state ─────────────────────────────────────────────────────────────
  if (!anomalyActive && !ciComplete) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
        <div className="w-20 h-20 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-center">
          <GitPullRequest size={36} className="text-slate-700" />
        </div>
        <div className="space-y-1.5">
          <p className="text-slate-500 text-sm font-semibold tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-display)' }}>
            No Open Patches
          </p>
          <p className="text-slate-700 text-xs font-mono leading-relaxed max-w-xs">
            When an anomaly is detected, the AI Agent will generate a fix.<br />
            Pull requests and CI results will appear here.
          </p>
        </div>
        <div className="flex items-center gap-5 px-6 py-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
          {[
            { label: 'Open PRs',  value: '0',    color: 'text-slate-400'   },
            { label: 'Last Merge',value: '2d ago',color: 'text-slate-500'  },
            { label: 'CI Pass Rate',value: '98.2%',color: 'text-emerald-400'},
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

  // ── Main panel ─────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── PR Header ── */}
      <div className={`
        flex-shrink-0 px-6 py-4 border-b backdrop-blur-sm
        transition-colors duration-700
        ${merged
          ? 'bg-purple-950/30 border-purple-900/40'
          : 'bg-slate-900/60 border-slate-800/60'
        }
      `}>
        <div className="flex items-start gap-5">
          {/* PR icon */}
          <div className={`
            w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500
            ${merged
              ? 'bg-purple-500/20 border border-purple-500/40 text-purple-400'
              : 'bg-sky-500/15 border border-sky-500/30 text-sky-400'
            }
          `}>
            {merged ? <GitMerge size={20} /> : <GitPullRequest size={20} />}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1.5 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono font-black tracking-widest uppercase border
                ${merged
                  ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                  : 'bg-sky-500/15 border-sky-500/30 text-sky-400'
                }`}>
                {merged ? 'Merged' : 'Open'}
              </span>
              <span className="text-[11px] font-mono text-slate-600">#2847</span>
              <span className="text-slate-700 text-xs">·</span>
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600">
                <GitBranch size={10} />
                <span className="text-emerald-500">fix/checkout-db-pool</span>
                <ChevronRight size={10} className="text-slate-700" />
                <span className="text-slate-500">main</span>
              </span>
              {merged && (
                <span className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-purple-400">
                  <GitCommit size={10} />
                  main@a3f8c1d
                </span>
              )}
            </div>
            <p className="text-slate-200 text-sm font-semibold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
              fix(checkout): release db connection in finally block, bump pool size
            </p>
            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-600 flex-wrap">
              <span className="flex items-center gap-1"><Bot size={9} className="text-sky-500" /> AI Agent</span>
              <span>·</span>
              <span className="text-emerald-500">+5</span>
              <span className="text-red-500">−2</span>
              <span>·</span>
              <span>1 file changed</span>
              <span>·</span>
              <span>Fixes #INCIDENT-2024-0523</span>
              <span className="ml-auto flex items-center gap-1 text-sky-500">
                <ExternalLink size={9} />
                github.com/…
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 space-y-5">

          {/* ── CI Pipeline Card ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            {/* CI header */}
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <Terminal size={13} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold tracking-wide">CI Pipeline</span>
                <span className="text-slate-700 text-xs">·</span>
                <span className="text-[10px] font-mono text-slate-600">
                  {ciComplete ? `All ${checks.length} checks passed` : ciRunning ? `${passedCount}/${checks.length} checks` : 'Queued'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {ciRunning && runningCheck && (
                  <span className="text-[10px] font-mono text-sky-500 flex items-center gap-1.5 animate-pulse">
                    <Loader2 size={9} className="animate-spin" />
                    {runningCheck.name}
                  </span>
                )}
                {ciComplete && (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                    <CheckCircle2 size={10} />
                    All checks passed
                  </span>
                )}
                {/* Re-run button */}
                <button
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60
                    text-slate-500 hover:text-slate-300 hover:border-slate-600 transition-all text-[10px] font-mono"
                  onClick={() => {/* no-op for demo */}}
                >
                  <RefreshCw size={9} />
                  Re-run
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-[3px] bg-slate-800/60 overflow-hidden">
              <div
                className={`h-full transition-all duration-700 ${ciComplete ? 'bg-emerald-500' : 'bg-sky-500'}`}
                style={{ width: `${(passedCount / checks.length) * 100}%` }}
              />
            </div>

            {/* Check rows */}
            <div className="bg-slate-950/40">
              {checks.map(c => <CiRow key={c.id} check={c} />)}
            </div>
          </div>

          {/* ── Diff Viewer Card ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            {/* Diff toolbar */}
            <button
              className="w-full flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50
                hover:bg-slate-900/90 transition-colors group"
              onClick={() => setDiffExpanded(e => !e)}
            >
              <div className="flex items-center gap-3">
                <FileCode2 size={13} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold">{rca.proposedFix.filename}</span>
                <span className="text-[10px] font-mono text-emerald-500">+5</span>
                <span className="text-[10px] font-mono text-red-500">−2</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={e => { e.stopPropagation(); handleCopy(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60
                    text-slate-500 hover:text-slate-300 transition-all text-[10px] font-mono"
                >
                  {copied ? <><Check size={9} className="text-emerald-400" /> Copied</> : <><Copy size={9} /> Copy</>}
                </button>
                {diffExpanded ? <ChevronUp size={14} className="text-slate-600" /> : <ChevronDown size={14} className="text-slate-600" />}
              </div>
            </button>

            {diffExpanded && (
              <div className="bg-[#070c14] overflow-x-auto">
                <div className="min-w-max">
                  {DIFF_LINES.map((entry, i) => <DiffLine key={i} entry={entry} idx={i} />)}
                </div>
              </div>
            )}
          </div>

          {/* ── Commit message (collapsible) ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50
                hover:bg-slate-900/90 transition-colors"
              onClick={() => setCommitExpanded(e => !e)}
            >
              <div className="flex items-center gap-3">
                <GitCommit size={13} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold">Commit Message</span>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  <Sparkles size={9} className="text-emerald-400" />
                  <span className="text-[9px] font-mono text-emerald-400">AI generated</span>
                </div>
              </div>
              {commitExpanded ? <ChevronUp size={14} className="text-slate-600" /> : <ChevronDown size={14} className="text-slate-600" />}
            </button>
            {commitExpanded && (
              <div className="px-5 py-4 bg-[#070c14]">
                <pre className="text-[11px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap">
                  {rca.proposedFix.commitMessage}
                </pre>
              </div>
            )}
          </div>

          {/* ── Reviewers ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <CircleDot size={13} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold">Reviewers</span>
                <span className="text-[10px] font-mono text-slate-600">{approvalCount} / {reviewers.length} approved</span>
              </div>
              {approvalCount >= 2 && (
                <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                  <Lock size={9} />
                  Merge requirements met
                </span>
              )}
            </div>
            <div className="p-4 bg-slate-950/30">
              <div className="grid grid-cols-3 gap-3">
                {reviewers.map(r => (
                  <div key={r.initials} className="flex flex-col gap-2">
                    <ReviewerAvatar r={r} />
                    {!r.approved && !merged && ciComplete && (
                      <button
                        onClick={() => handleApprove(r.initials)}
                        className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-emerald-500/10 border
                          border-emerald-500/30 text-emerald-400 text-[10px] font-mono hover:bg-emerald-500/20 transition-all"
                      >
                        <Check size={10} />
                        Approve
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {/* Approval progress bar */}
              <div className="mt-4 flex items-center gap-3">
                <div className="flex-1 h-1.5 rounded-full bg-slate-800/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                    style={{ width: `${(approvalCount / reviewers.length) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-600 tabular-nums w-12 text-right">
                  {approvalCount}/{reviewers.length}
                </span>
              </div>
            </div>
          </div>

          {/* ── Deploy Pipeline (visible after merge) ── */}
          {merged && (
            <div className="rounded-2xl border border-purple-900/50 overflow-hidden
              animate-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-3 px-5 py-3 bg-purple-950/30 border-b border-purple-900/40">
                <Truck size={13} className="text-purple-400" />
                <span className="text-[11px] font-mono text-purple-300 font-semibold">Deploy Pipeline · prod-k8s-01</span>
                {deployPhase === 'done' && (
                  <span className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                    <CheckCircle2 size={10} />
                    Live in production
                  </span>
                )}
              </div>
              <div className="bg-slate-950/50">
                {DEPLOY_STEPS.map((step, i) => (
                  <DeployRow
                    key={step.phase}
                    phase={step.phase}
                    label={step.label}
                    detail={step.detail}
                    active={deployIdx === i && deployPhase !== 'done' && i < DEPLOY_STEPS.length - 1}
                    done={deployIdx > i || (deployPhase === 'done' && i === DEPLOY_STEPS.length - 1)}
                    failed={false}
                  />
                ))}
              </div>
              {deployPhase === 'done' && (
                <div className="px-5 py-4 bg-emerald-950/20 border-t border-emerald-900/30
                  animate-in fade-in duration-700">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
                      <div className="relative w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <Sparkles size={14} className="text-emerald-400" />
                      </div>
                    </div>
                    <div>
                      <p className="text-emerald-300 text-[12px] font-mono font-bold">
                        Incident resolved · Circuit breaker CLOSED
                      </p>
                      <p className="text-emerald-700 text-[10px] font-mono mt-0.5">
                        /api/checkout returning 200 OK · latency back to baseline 64ms
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="h-2" />
        </div>
      </div>

      {/* ── Merge toolbar ── */}
      {!merged && (
        <div className="flex-shrink-0 border-t border-slate-800/60 bg-slate-900/60 backdrop-blur-sm px-6 py-4">
          <div className="flex items-center gap-4">
            {/* Requirements checklist */}
            <div className="flex items-center gap-4 text-[10px] font-mono flex-1">
              <span className={`flex items-center gap-1.5 transition-colors duration-500 ${ciComplete ? 'text-emerald-400' : 'text-slate-700'}`}>
                {ciComplete ? <Check size={10} /> : <Clock size={10} />}
                CI checks
              </span>
              <span className={`flex items-center gap-1.5 transition-colors duration-500 ${approvalCount >= 2 ? 'text-emerald-400' : 'text-slate-700'}`}>
                {approvalCount >= 2 ? <Check size={10} /> : <Clock size={10} />}
                2 approvals
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Check size={10} />
                No conflicts
              </span>
            </div>

            {/* Merge button */}
            {mergeConfirm ? (
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-amber-300">Deploy to production?</span>
                <button
                  onClick={() => setMergeConfirm(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-400
                    text-[11px] font-mono hover:border-slate-600 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMerge}
                  className="relative flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono font-bold
                    text-[12px] bg-purple-600 border border-purple-500 text-white
                    shadow-lg shadow-purple-950/60 hover:bg-purple-500 transition-all overflow-hidden group"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                    translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                  <GitMerge size={14} />
                  Confirm Merge
                </button>
              </div>
            ) : (
              <button
                onClick={handleMerge}
                disabled={!ciComplete || !allChecksPassed}
                className={`
                  relative flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono font-bold text-[12px]
                  border transition-all duration-300 overflow-hidden group
                  ${ciComplete && allChecksPassed
                    ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-950/60 hover:bg-purple-500 hover:shadow-purple-800/60'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-600 cursor-not-allowed'
                  }
                `}
              >
                {ciComplete && allChecksPassed && (
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                    translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                )}
                <GitMerge size={14} />
                Merge &amp; Deploy to Production
                {!ciComplete && <Loader2 size={12} className="animate-spin ml-1" />}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Post-merge status bar */}
      {merged && deployPhase === 'done' && (
        <div className="flex-shrink-0 border-t border-emerald-900/40 bg-emerald-950/20 px-6 py-3
          flex items-center gap-3 animate-in slide-in-from-bottom-1 duration-500">
          <Play size={11} className="text-emerald-400" />
          <span className="text-[11px] font-mono text-emerald-400 font-semibold">Production deploy successful</span>
          <span className="text-emerald-700 text-xs">·</span>
          <span className="text-[11px] font-mono text-emerald-700">INCIDENT-2024-0523 resolved · MTTR 6m 42s</span>
          <div className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400">All systems nominal</span>
          </div>
        </div>
      )}
    </div>
  );
}