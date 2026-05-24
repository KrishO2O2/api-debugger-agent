'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FileWarning,
  Lock,
  Radio,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sparkles,
  Terminal,
} from 'lucide-react';

// ─────────────────────────────────────────────
//  Animated Security Score Gauge
// ─────────────────────────────────────────────
function SecurityScoreGauge({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const r = 50;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 500);
    return () => clearTimeout(t);
  }, [score]);

  const fill     = (animated / 100) * circ;
  const color    = score >= 80 ? '#10b981' : score >= 55 ? '#f59e0b' : '#ef4444';
  const labelColor = score >= 80 ? 'text-emerald-400' : score >= 55 ? 'text-amber-400' : 'text-red-400';
  const label    = score >= 80 ? 'Secure' : score >= 55 ? 'Fair' : 'At Risk';

  return (
    <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
      <svg width="112" height="112" className="-rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="#1e293b" strokeWidth="9" />
        <circle
          cx="56" cy="56" r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${circ - fill}`}
          style={{ transition: 'stroke-dasharray 1.5s cubic-bezier(0.16, 1, 0.3, 1)', filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center gap-0.5">
        <span className={`text-2xl font-bold font-mono leading-none tabular-nums ${labelColor}`}>
          {animated}
        </span>
        <span className={`text-[9px] font-mono uppercase tracking-wider ${labelColor} opacity-70`}>
          {label}
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Vulnerability Row
// ─────────────────────────────────────────────
type Sev = 'critical' | 'high' | 'medium' | 'low';
const SEV_CFG: Record<Sev, { dot: string; text: string; bg: string; border: string; ping: boolean }> = {
  critical: { dot: 'bg-red-500',    text: 'text-red-400',    bg: 'bg-red-950/30',     border: 'border-red-900/40',    ping: true  },
  high:     { dot: 'bg-orange-500', text: 'text-orange-400', bg: 'bg-orange-950/20',  border: 'border-orange-900/30', ping: false },
  medium:   { dot: 'bg-amber-500',  text: 'text-amber-400',  bg: 'bg-amber-950/15',   border: 'border-amber-900/20',  ping: false },
  low:      { dot: 'bg-slate-500',  text: 'text-slate-500',  bg: 'bg-slate-800/20',   border: 'border-slate-700/20',  ping: false },
};

function VulnRow({ severity, label, count, cve }: { severity: Sev; label: string; count: number; cve?: string }) {
  const cfg = SEV_CFG[severity];
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${cfg.bg} ${cfg.border}`}>
      <span className="relative flex h-2 w-2 flex-shrink-0">
        {cfg.ping && <span className={`absolute inset-0 rounded-full ${cfg.dot} animate-ping opacity-60`} />}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${cfg.dot}`} />
      </span>
      <span className={`text-[10px] font-mono font-semibold uppercase tracking-widest ${cfg.text} w-14 flex-shrink-0`}>
        {severity}
      </span>
      {cve && (
        <span className="text-[10px] font-mono text-slate-700 flex-shrink-0">{cve}</span>
      )}
      <span className="flex-1 text-[11px] font-mono text-slate-500 truncate">{label}</span>
      <span className={`text-sm font-mono font-bold tabular-nums flex-shrink-0 ${cfg.text}`}>{count}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Compliance Badge
// ─────────────────────────────────────────────
type ComplianceStatus = 'compliant' | 'partial' | 'pending';
const COMP_CFG: Record<ComplianceStatus, { bg: string; border: string; text: string; dot: string; dotAnim: boolean; label: string }> = {
  compliant: { bg: 'bg-emerald-950/35', border: 'border-emerald-800/50', text: 'text-emerald-400', dot: 'bg-emerald-500', dotAnim: false, label: 'Compliant' },
  partial:   { bg: 'bg-amber-950/30',   border: 'border-amber-800/40',   text: 'text-amber-400',   dot: 'bg-amber-500',   dotAnim: true,  label: 'In Progress' },
  pending:   { bg: 'bg-slate-800/30',   border: 'border-slate-700/40',   text: 'text-slate-600',   dot: 'bg-slate-600',   dotAnim: false, label: 'Not Started' },
};

function ComplianceBadge({ name, subtitle, status, icon: Icon }: {
  name: string; subtitle: string; status: ComplianceStatus; icon: React.ElementType;
}) {
  const cfg = COMP_CFG[status];
  return (
    <div className={`flex flex-col items-center gap-2 px-3 py-4 rounded-xl border ${cfg.bg} ${cfg.border} transition-all duration-300 hover:scale-[1.02]`}>
      <Icon size={18} className={cfg.text} />
      <div className="text-center">
        <p className="text-[11px] font-mono font-semibold text-slate-300 leading-none">{name}</p>
        <p className="text-[9px] font-mono text-slate-700 mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/60">
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot} ${cfg.dotAnim ? 'animate-pulse' : ''}`} />
        <span className={`text-[9px] font-mono uppercase tracking-widest ${cfg.text}`}>{cfg.label}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Redacted Auth Event Row
// ─────────────────────────────────────────────
const AUTH_EVENTS = [
  { ts: '21:47:03', service: 'auth-svc',   barW: '62%', tag: 'BRUTE_FORCE',    tagColor: 'text-red-400 bg-red-950/50 border-red-900/40' },
  { ts: '21:44:51', service: 'api-gw',     barW: '48%', tag: 'GEO_ANOMALY',    tagColor: 'text-amber-400 bg-amber-950/40 border-amber-900/30' },
  { ts: '21:41:18', service: 'auth-svc',   barW: '71%', tag: 'RATE_LIMIT',     tagColor: 'text-amber-400 bg-amber-950/40 border-amber-900/30' },
  { ts: '21:38:02', service: 'users-svc',  barW: '55%', tag: 'INVALID_TOKEN',  tagColor: 'text-orange-400 bg-orange-950/40 border-orange-900/30' },
  { ts: '21:35:44', service: 'auth-svc',   barW: '60%', tag: 'BRUTE_FORCE',    tagColor: 'text-red-400 bg-red-950/50 border-red-900/40' },
];

function AuthEventRow({ event, revealed }: { event: typeof AUTH_EVENTS[0]; revealed: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800/30 last:border-0 group transition-colors hover:bg-slate-900/30">
      <span className="text-[10px] font-mono text-slate-700 tabular-nums w-16 flex-shrink-0">{event.ts}</span>
      <span className="text-[10px] font-mono text-slate-600 w-20 flex-shrink-0">{event.service}</span>
      {revealed ? (
        <>
          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${event.tagColor} flex-shrink-0`}>
            {event.tag}
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-slate-800/60 overflow-hidden">
            <div className="h-full rounded-full bg-amber-500/40 transition-all duration-700" style={{ width: event.barW }} />
          </div>
          <span className="text-[10px] font-mono text-slate-700">US-RU</span>
        </>
      ) : (
        <>
          <div className="flex-1 h-2.5 rounded bg-slate-800/60 overflow-hidden">
            <div className="h-full w-full bg-gradient-to-r from-slate-800/60 via-slate-700/40 to-slate-800/60 animate-pulse" />
          </div>
          <div className="w-12 h-2.5 rounded bg-slate-800/40 animate-pulse" />
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Main Panel
// ─────────────────────────────────────────────
export default function SecurityPanel() {
  const [revealed, setRevealed] = useState(false);
  const [scanPct,  setScanPct]  = useState(0);

  /* Animate the "live scan" progress bar on mount */
  useEffect(() => {
    const t = setTimeout(() => setScanPct(100), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Header ── */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-amber-900/30 bg-amber-950/10">
        <div className="flex items-center gap-3">
          <Shield size={13} className="text-amber-400" />
          <span className="text-[11px] font-mono text-amber-400 tracking-widest uppercase">Security Audit Center</span>
          <span className="text-slate-700">·</span>
          <span className="text-[11px] font-mono text-slate-500">us-east-1 · prod-k8s-01</span>
          <span className="text-slate-700">·</span>
          <div className="flex items-center gap-1.5">
            <Radio size={10} className="text-amber-500 animate-pulse" />
            <span className="text-[10px] font-mono text-amber-600 tracking-widest uppercase">Scanning</span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30">
          <Lock size={10} className="text-amber-400" />
          <span className="text-[10px] font-mono text-amber-400 font-bold tracking-widest uppercase">Preview Mode</span>
          <Sparkles size={10} className="text-amber-400" />
        </div>
      </div>

      {/* Live scan progress strip */}
      <div className="flex-shrink-0 h-[2px] bg-slate-800/60 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600"
          style={{ width: `${scanPct}%`, transition: 'width 2.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-5">

          {/* ── Overview Row ── */}
          <div className="grid grid-cols-3 gap-4">

            {/* Score card */}
            <div className="flex items-center gap-5 p-5 rounded-2xl bg-slate-900/60 border border-amber-900/20">
              <SecurityScoreGauge score={74} />
              <div className="space-y-2">
                <p className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">Security Score</p>
                <p className="text-amber-300 text-[12px] font-mono font-semibold">Needs Attention</p>
                <p className="text-slate-600 text-[10px] font-mono leading-relaxed">
                  3 vulnerabilities<br />
                  7 auth anomalies
                </p>
              </div>
            </div>

            {/* Stat grid */}
            <div className="col-span-2 grid grid-cols-2 grid-rows-2 gap-3">
              {[
                { label: 'Open CVEs',      value: '3',    sub: '2 high severity',   danger: true  },
                { label: 'Secrets Leaked', value: '0',    sub: 'Last scan: 2m ago', danger: false },
                { label: 'Auth Anomalies', value: '7',    sub: 'last 24 hours',     danger: true  },
                { label: 'Outdated Deps',  value: '14',   sub: 'of 312 packages',   danger: false },
              ].map(m => (
                <div key={m.label} className={`
                  flex flex-col gap-1 px-4 py-3 rounded-xl border transition-colors duration-300
                  ${m.danger ? 'bg-red-950/25 border-red-900/40' : 'bg-slate-900/50 border-slate-800/50'}
                `}>
                  <span className="text-[9px] font-mono text-slate-700 uppercase tracking-widest">{m.label}</span>
                  <span className={`text-xl font-mono font-bold tabular-nums leading-none ${m.danger ? 'text-red-400' : 'text-slate-300'}`}>
                    {m.value}
                  </span>
                  <span className="text-[9px] font-mono text-slate-700">{m.sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Vulnerability Breakdown ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <ShieldAlert size={12} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold">Vulnerability Summary</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Snyk · OWASP · NVD
                <span className="text-slate-700 ml-1">· Scanned 2m ago</span>
              </div>
            </div>
            <div className="p-4 space-y-2 bg-slate-950/30">
              <VulnRow severity="critical" cve="CVE-2024-3094" label="XZ Utils backdoor in liblzma" count={1} />
              <VulnRow severity="high"     cve="CVE-2023-4863" label="Prototype pollution — lodash <4.17.21" count={2} />
              <VulnRow severity="medium"                        label="TLS 1.0/1.1 enabled on pg-primary-01" count={3} />
              <VulnRow severity="low"                           label="Missing security headers on /api/* routes" count={8} />
            </div>
            <div className="flex items-center justify-between px-5 py-2.5 bg-slate-900/40 border-t border-slate-800/30">
              <span className="text-[10px] font-mono text-slate-700">14 total findings · 3 actionable</span>
              <button className="flex items-center gap-1.5 text-[10px] font-mono text-sky-500 hover:text-sky-300 transition-colors">
                View full report <ChevronRight size={10} />
              </button>
            </div>
          </div>

          {/* ── Compliance Frameworks ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3 bg-slate-900/70 border-b border-slate-800/50">
              <ShieldCheck size={12} className="text-slate-600" />
              <span className="text-[11px] font-mono text-slate-400 font-semibold">Compliance Frameworks</span>
              <div className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
                <CheckCircle2 size={10} className="text-emerald-500" /> 2 of 4 compliant
              </div>
            </div>
            <div className="p-4 grid grid-cols-4 gap-3 bg-slate-950/30">
              <ComplianceBadge name="SOC 2 Type II" subtitle="Annual audit"    status="compliant" icon={ShieldCheck}  />
              <ComplianceBadge name="PCI-DSS v4"    subtitle="Q3 review"       status="partial"   icon={AlertTriangle} />
              <ComplianceBadge name="ISO 27001"      subtitle="Cert in progress"status="partial"   icon={AlertTriangle} />
              <ComplianceBadge name="GDPR"           subtitle="EU processing"   status="compliant" icon={ShieldCheck}  />
            </div>
          </div>

          {/* ── Auth Anomaly Log ── */}
          <div className="rounded-2xl border border-slate-800/70 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-slate-900/70 border-b border-slate-800/50">
              <div className="flex items-center gap-3">
                <Terminal size={12} className="text-slate-600" />
                <span className="text-[11px] font-mono text-slate-400 font-semibold">Auth Anomaly Log</span>
                <div className="flex items-center gap-1.5 ml-1">
                  <Radio size={9} className="text-amber-500 animate-pulse" />
                  <span className="text-[10px] font-mono text-amber-600 uppercase tracking-widest">Live</span>
                </div>
              </div>
              <button
                onClick={() => setRevealed(r => !r)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60
                  text-slate-500 hover:text-slate-200 hover:border-slate-500 transition-all text-[10px] font-mono"
              >
                {revealed
                  ? <><EyeOff size={10} /> Redact</>
                  : <><Eye size={10} /> Preview</>
                }
              </button>
            </div>

            {/* Column headers */}
            <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-800/30 bg-slate-900/30">
              {['Time', 'Service', 'Event Type', 'Risk Signal', 'Region'].map(h => (
                <span key={h} className="text-[9px] font-mono text-slate-700 uppercase tracking-widest first:w-16 first:flex-shrink-0 [&:nth-child(2)]:w-20 [&:nth-child(2)]:flex-shrink-0">
                  {h}
                </span>
              ))}
            </div>

            <div className={`bg-slate-950/40 transition-all duration-500 ${!revealed ? 'blur-[1.5px]' : ''}`}>
              {AUTH_EVENTS.map((ev, i) => (
                <AuthEventRow key={i} event={ev} revealed={revealed} />
              ))}
            </div>

            {!revealed && (
              <div className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900/40 border-t border-slate-800/30">
                <Lock size={10} className="text-slate-700" />
                <span className="text-[10px] font-mono text-slate-700">Click Preview to reveal event details</span>
              </div>
            )}
          </div>

          {/* ── Upgrade CTA ── */}
          <div className="relative overflow-hidden flex items-center gap-5 px-6 py-5 rounded-2xl border border-amber-900/40">
            {/* Background shimmer */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-950/30 via-amber-950/10 to-transparent pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-700/50 to-transparent" />

            <div className="relative w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={22} className="text-amber-400" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center">
                <Sparkles size={8} className="text-amber-950" />
              </span>
            </div>

            <div className="relative flex-1">
              <p className="text-amber-300 text-[12px] font-mono font-bold mb-1">Full Security Suite — Coming Soon</p>
              <p className="text-amber-800 text-[10px] font-mono leading-relaxed">
                Real-time CVE monitoring · SIEM integration · Automated remediation patches · Pen test scheduling · Zero-trust policy engine
              </p>
            </div>

            <button className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40
              text-amber-400 text-[11px] font-mono font-semibold hover:bg-amber-500/25 hover:border-amber-500/60
              transition-all duration-200 flex-shrink-0 group overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent
                translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
              <Sparkles size={12} />
              Enable Preview
              <ChevronRight size={12} />
            </button>
          </div>

          {/* Spacer */}
          <div className="h-4" />
        </div>
      </div>
    </div>
  );
}