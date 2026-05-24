'use client';

import '@xyflow/react/dist/style.css';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  MarkerType,
  BackgroundVariant,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Globe,
  ShoppingCart,
  Shield,
  Zap,
} from 'lucide-react';

// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────
type ServiceStatus = 'healthy' | 'error';
type IconKey = 'frontend' | 'auth' | 'checkout' | 'database';

type ServiceNodeData = {
  label: string;
  sublabel: string;
  iconKey: IconKey;
  status: ServiceStatus;
  latency: string;
  rps: string;
  hasTarget: boolean;
  hasSource: boolean;
};

// ─────────────────────────────────────────────
//  Icon + Accent Maps
// ─────────────────────────────────────────────
const ICON_MAP: Record<IconKey, React.ComponentType<{ size?: number; className?: string }>> = {
  frontend: Globe,
  auth: Shield,
  checkout: ShoppingCart,
  database: Database,
};

type AccentConfig = { text: string; bg: string; border: string; glow: string };
const ACCENT_MAP: Record<IconKey, AccentConfig> = {
  frontend: { text: 'text-sky-400',    bg: 'bg-sky-500/15',     border: 'border-sky-500/40',    glow: 'shadow-sky-500/20' },
  auth:     { text: 'text-violet-400', bg: 'bg-violet-500/15',  border: 'border-violet-500/40', glow: 'shadow-violet-500/20' },
  checkout: { text: 'text-amber-400',  bg: 'bg-amber-500/15',   border: 'border-amber-500/40',  glow: 'shadow-amber-500/20' },
  database: { text: 'text-emerald-400',bg: 'bg-emerald-500/15', border: 'border-emerald-500/40',glow: 'shadow-emerald-500/20' },
};

const ERROR_CONFIG = {
  text: 'text-red-400',
  bg: 'bg-red-500/15',
  border: 'border-red-500',
  glow: 'shadow-red-500/40',
};

// ─────────────────────────────────────────────
//  Custom Node Component
// ─────────────────────────────────────────────
function ServiceNodeComponent({ data }: NodeProps) {
  const d = data as ServiceNodeData;
  const Icon = ICON_MAP[d.iconKey];
  const isError = d.status === 'error';
  const accent = isError ? ERROR_CONFIG : ACCENT_MAP[d.iconKey];

  return (
    <>
      {d.hasTarget && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2.5 !h-2.5 !border-2 !border-slate-600 !bg-slate-800"
        />
      )}

      {/* Card */}
      <div
        className={`
          relative w-48 rounded-2xl border bg-slate-900/95 backdrop-blur-md
          shadow-xl transition-all duration-700 ease-in-out overflow-hidden
          ${accent.border}
          ${isError ? `shadow-lg ${accent.glow}` : ''}
        `}
        style={{
          boxShadow: isError
            ? '0 0 0 1px rgba(239,68,68,0.5), 0 0 30px rgba(239,68,68,0.25), 0 8px 32px rgba(0,0,0,0.4)'
            : '0 4px 24px rgba(0,0,0,0.4)',
        }}
      >
        {/* Top shimmer line */}
        <div
          className={`absolute top-0 left-0 right-0 h-px transition-colors duration-700 ${
            isError ? 'bg-gradient-to-r from-transparent via-red-500 to-transparent' : `bg-gradient-to-r from-transparent ${accent.text.replace('text-', 'via-')} to-transparent opacity-40`
          }`}
        />

        {/* Error pulsing ring (absolute, behind card) */}
        {isError && (
          <div className="absolute inset-0 rounded-2xl border border-red-500/30 animate-ping pointer-events-none" />
        )}

        <div className="p-4">
          {/* Header row */}
          <div className="flex items-start justify-between mb-3">
            {/* Icon badge */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-700 ${accent.bg}`}
            >
              <Icon size={17} className={`${accent.text} transition-colors duration-700`} />
            </div>

            {/* Status indicator */}
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all duration-700
              ${isError
                ? 'bg-red-950/60 border-red-800/60'
                : 'bg-slate-800/60 border-slate-700/40'
              }`}
            >
              {isError ? (
                <AlertTriangle size={9} className="text-red-400" />
              ) : (
                <CheckCircle2 size={9} className="text-emerald-400" />
              )}
              <span className={`text-[9px] font-mono tracking-widest font-bold transition-colors duration-700 ${
                isError ? 'text-red-400' : 'text-emerald-400'
              }`}>
                {isError ? 'CRITICAL' : 'HEALTHY'}
              </span>
            </div>
          </div>

          {/* Label */}
          <div className="mb-3">
            <p className="text-slate-100 text-[13px] font-semibold leading-tight tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
              {d.label}
            </p>
            <p className="text-slate-500 text-[10px] mt-0.5 font-mono">{d.sublabel}</p>
          </div>

          {/* Metrics row */}
          <div
            className={`flex gap-0 rounded-xl overflow-hidden border transition-colors duration-700 ${
              isError ? 'border-red-900/40' : 'border-slate-800/60'
            }`}
          >
            <div className={`flex-1 px-3 py-2 transition-colors duration-700 ${isError ? 'bg-red-950/30' : 'bg-slate-800/40'}`}>
              <p className="text-[9px] text-slate-600 uppercase tracking-widest mb-0.5">Latency</p>
              <p className={`text-[12px] font-mono font-bold transition-colors duration-700 ${isError ? 'text-red-400' : 'text-slate-200'}`}>
                {d.latency}
              </p>
            </div>
            <div className={`w-px transition-colors duration-700 ${isError ? 'bg-red-900/30' : 'bg-slate-700/40'}`} />
            <div className={`flex-1 px-3 py-2 transition-colors duration-700 ${isError ? 'bg-red-950/30' : 'bg-slate-800/40'}`}>
              <p className="text-[9px] text-slate-600 uppercase tracking-widest mb-0.5">Req/s</p>
              <p className={`text-[12px] font-mono font-bold transition-colors duration-700 ${isError ? 'text-red-400' : 'text-slate-200'}`}>
                {d.rps}
              </p>
            </div>
          </div>
        </div>
      </div>

      {d.hasSource && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-2.5 !h-2.5 !border-2 !border-slate-600 !bg-slate-800"
        />
      )}
    </>
  );
}

const nodeTypes = { serviceNode: ServiceNodeComponent };

// ─────────────────────────────────────────────
//  Initial Graph Data
// ─────────────────────────────────────────────
const buildNodes = (checkoutError: boolean): Node[] => [
  {
    id: 'frontend',
    type: 'serviceNode',
    position: { x: 30, y: 210 },
    data: {
      label: 'Frontend App',
      sublabel: 'Next.js · Vercel Edge',
      iconKey: 'frontend',
      status: 'healthy',
      latency: '12ms',
      rps: '842',
      hasTarget: false,
      hasSource: true,
    } satisfies ServiceNodeData,
  },
  {
    id: 'auth',
    type: 'serviceNode',
    position: { x: 350, y: 50 },
    data: {
      label: 'Auth Service',
      sublabel: 'JWT · Redis Session',
      iconKey: 'auth',
      status: 'healthy',
      latency: '34ms',
      rps: '210',
      hasTarget: true,
      hasSource: false,
    } satisfies ServiceNodeData,
  },
  {
    id: 'checkout',
    type: 'serviceNode',
    position: { x: 350, y: 370 },
    data: {
      label: 'Checkout Service',
      sublabel: 'Node.js · Express',
      iconKey: 'checkout',
      status: checkoutError ? 'error' : 'healthy',
      latency: checkoutError ? '5210ms' : '67ms',
      rps: checkoutError ? '0' : '315',
      hasTarget: true,
      hasSource: true,
    } satisfies ServiceNodeData,
  },
  {
    id: 'database',
    type: 'serviceNode',
    position: { x: 670, y: 210 },
    data: {
      label: 'PostgreSQL Primary',
      sublabel: 'pg-primary-01 · us-east-1',
      iconKey: 'database',
      status: checkoutError ? 'error' : 'healthy',
      latency: checkoutError ? 'TIMEOUT' : '8ms',
      rps: checkoutError ? '0' : '1.2k',
      hasTarget: true,
      hasSource: false,
    } satisfies ServiceNodeData,
  },
];

const buildEdges = (checkoutError: boolean): Edge[] => [
  {
    id: 'e-frontend-auth',
    source: 'frontend',
    target: 'auth',
    animated: false,
    style: { stroke: '#334155', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#334155', width: 18, height: 18 },
  },
  {
    id: 'e-frontend-checkout',
    source: 'frontend',
    target: 'checkout',
    animated: false,
    style: { stroke: '#334155', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#334155', width: 18, height: 18 },
  },
  {
    id: 'e-checkout-db',
    source: 'checkout',
    target: 'database',
    animated: checkoutError,
    style: {
      stroke: checkoutError ? '#ef4444' : '#334155',
      strokeWidth: checkoutError ? 3 : 2,
      filter: checkoutError ? 'drop-shadow(0 0 6px rgba(239,68,68,0.8))' : 'none',
      transition: 'stroke 0.5s, stroke-width 0.3s',
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: checkoutError ? '#ef4444' : '#334155',
      width: 18,
      height: 18,
    },
  },
];

// ─────────────────────────────────────────────
//  Props
// ─────────────────────────────────────────────
interface TopologyCanvasProps {
  onAnomalyChange?: (active: boolean) => void;
}

// ─────────────────────────────────────────────
//  Main Component
// ─────────────────────────────────────────────
export default function TopologyCanvas({ onAnomalyChange }: TopologyCanvasProps) {
  const [anomalyActive, setAnomalyActive] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState(buildNodes(false));
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildEdges(false));
  const [errorCount, setErrorCount] = useState(0);
  
  const counterRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyState = useCallback((isError: boolean) => {
    setNodes(buildNodes(isError));
    setEdges(buildEdges(isError));
    setAnomalyActive(isError);
    onAnomalyChange?.(isError);
  }, [setNodes, setEdges, onAnomalyChange]);

  const handleToggle = useCallback(() => {
    if (anomalyActive) {
      // Reset
      if (counterRef.current) clearInterval(counterRef.current);
      if (phaseTimerRef.current) {
        clearTimeout(phaseTimerRef.current);
        phaseTimerRef.current = null;
      }
      setErrorCount(0);
      applyState(false);
    } else {
      // Fire anomaly — stagger: checkout turns red first, then after 400ms DB turns red
      setAnomalyActive(true);
      onAnomalyChange?.(true);

      // Phase 1: checkout error
      setNodes(buildNodes(false).map(n =>
        n.id === 'checkout'
          ? { ...n, data: { ...n.data, status: 'error', latency: '5210ms', rps: '0' } }
          : n
      ));

      // Phase 2: propagate to DB + animate edge
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = setTimeout(() => {
        setNodes(buildNodes(true));
        setEdges(buildEdges(true));
      }, 400);

      // Error counter ticker
      let count = 0;
      counterRef.current = setInterval(() => {
        count += Math.floor(Math.random() * 8) + 3;
        setErrorCount(count);
      }, 800);
    }
  }, [anomalyActive, applyState, setNodes, setEdges, onAnomalyChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { 
      if (counterRef.current) clearInterval(counterRef.current); 
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      {/* ── ReactFlow CSS overrides ── */}
      <style>{`
        .react-flow__renderer { border-radius: 0; }
        .react-flow__pane { cursor: default !important; }
        .react-flow__controls {
          background: rgba(2,6,23,0.85);
          border: 1px solid rgba(51,65,85,0.5);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.4);
        }
        .react-flow__controls-button {
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(51,65,85,0.3);
          fill: #475569;
          transition: fill 0.15s, background 0.15s;
        }
        .react-flow__controls-button:hover {
          background: rgba(51,65,85,0.3);
          fill: #94a3b8;
        }
        .react-flow__controls-button:last-child { border-bottom: none; }
        .react-flow__attribution { display: none; }
        /* Animated error edge dashes */
        .react-flow__edge.animated .react-flow__edge-path {
          stroke-dasharray: 10 6;
          animation: edgeDash 0.6s linear infinite;
        }
        @keyframes edgeDash {
          to { stroke-dashoffset: -32; }
        }
      `}</style>

      {/* ── ReactFlow ── */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnScroll={true}
        panOnDrag={true}
        colorMode="dark"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={1.2}
          color={anomalyActive ? 'rgba(239,68,68,0.08)' : 'rgba(51,65,85,0.5)'}
          style={{ transition: 'color 1s' }}
        />
        <Controls showInteractive={false} position="bottom-left" />
      </ReactFlow>

      {/* ── Overlay: Alert Banner ── */}
      {anomalyActive && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3
          px-5 py-2.5 rounded-full bg-red-950/90 border border-red-500/50 backdrop-blur-sm
          shadow-xl shadow-red-900/40 animate-in fade-in slide-in-from-top-2 duration-300"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-red-200 text-xs font-mono tracking-widest uppercase">
            Anomaly Detected
          </span>
          <span className="text-red-500/60 text-xs font-mono">·</span>
          <span className="text-red-300 text-xs font-mono">/api/checkout → DB</span>
          {errorCount > 0 && (
            <>
              <span className="text-red-500/60 text-xs font-mono">·</span>
              <span className="text-red-400 text-xs font-mono font-bold tabular-nums">
                {errorCount} errors
              </span>
            </>
          )}
        </div>
      )}

      {/* ── Overlay: Simulate Button ── */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={handleToggle}
          className={`
            group relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl
            font-mono text-sm font-semibold tracking-wide
            border transition-all duration-300 backdrop-blur-sm
            overflow-hidden
            ${anomalyActive
              ? 'bg-slate-900/90 border-slate-700/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              : 'bg-red-600 border-red-500 text-white hover:bg-red-500 shadow-lg shadow-red-900/60 hover:shadow-red-700/60'
            }
          `}
        >
          {/* Button shimmer on hover (healthy state only) */}
          {!anomalyActive && (
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
              translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
          )}
          <Zap
            size={15}
            className={`transition-transform duration-200 ${anomalyActive ? '' : 'group-hover:scale-110'}`}
            fill={anomalyActive ? 'none' : 'currentColor'}
          />
          <span>{anomalyActive ? 'Reset System' : 'Simulate Anomaly'}</span>
        </button>
      </div>

      {/* ── Overlay: Legend ── */}
      <div className="absolute bottom-10 right-4 z-10 flex flex-col gap-1.5
        px-3 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800/60 backdrop-blur-sm"
      >
        <p className="text-[9px] font-mono text-slate-600 uppercase tracking-widest mb-1">Legend</p>
        {[
          { color: 'bg-slate-600', label: 'Normal traffic' },
          { color: 'bg-red-500', label: 'Error / Timeout' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`w-4 h-0.5 rounded-full ${color}`} />
            <span className="text-[10px] font-mono text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}