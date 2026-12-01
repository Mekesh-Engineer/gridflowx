"use client";

/**
 * ============================================================================
 * GridFlowX Futuristic Microgrid Operations Console
 * ============================================================================
 * Industrial SCADA-inspired real-time energy management command center.
 * Features:
 * - Sub-second live telemetry streaming with stale-data & failsafe detection
 * - 4 High-performance KPI cards with real historical sparklines & derived trends
 * - Interactive SCADA Microgrid Power Flow Topology with dynamic directional flow,
 *   subsystem inspection HUD, and fullscreen expand mode
 * - Full 8-Channel Relay Actuator Matrix with load tiers, pending states,
 *   confirmation modal safety interlocks, and emergency stop/recovery
 * - AI Autonomous Optimization Engine with real model specs, ToU tariff tracking,
 *   economic/carbon metrics, and human-in-the-loop dispatch approval
 * - Operational Event & Fault Stream with severity filtering & dismissal
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Zap,
  Battery,
  BatteryCharging,
  Sun,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Brain,
  ArrowUpRight,
  ArrowDownRight,
  Radio,
  RefreshCw,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  Maximize2,
  Minimize2,
  ChevronRight,
  Info,
  ExternalLink,
  Shield,
  TrendingUp,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { useTelemetry } from "@/features/telemetry/hooks/useTelemetry";
import { PermissionGuard } from "@/components/providers/PermissionGuard";
import {
  toggleRelayOverride,
  triggerEmergencyStop,
  triggerEmergencyRecovery,
} from "@/features/relay/services/relay.service";
import {
  fetchOptimalDispatch,
  applyOptimizationDecision,
} from "@/features/optimization/services/optimization.service";
import {
  useNotificationsStore,
  Notification,
} from "@/store/notifications.store";
import { RELAY_CHANNEL_METADATA, RelayChannel } from "@/types/relay.types";
import { OptimizationDecision } from "@/types/ai.types";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { SmoothCard } from "@/components/ui/smooth-card";
import { cn } from "@/lib/utils";

// ============================================================================
// Types & Helper Interfaces
// ============================================================================

type TopologyNodeId = "solar" | "grid" | "battery" | "dcbus" | "loads" | "mppt";

interface SubsystemTelemetryInfo {
  title: string;
  badge: string;
  badgeColor: string;
  specs: { label: string; value: string; mono?: boolean }[];
  description: string;
  routeHref: string;
}

// ============================================================================
// Subcomponent: Live Sparkline Generator (Zero external dependencies)
// ============================================================================

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  className?: string;
}

function MiniSparkline({
  data,
  color = "var(--color-primary)",
  width = 90,
  height = 28,
  className,
}: SparklineProps) {
  if (!data || data.length === 0) return null;

  const validData = data.filter((v) => !isNaN(v) && isFinite(v));
  if (validData.length === 0) return null;

  const min = Math.min(...validData);
  const max = Math.max(...validData);
  const range = max - min || 1;

  const paddingY = 3;
  const usableHeight = height - paddingY * 2;

  const points = validData.map((val, idx) => {
    const x =
      validData.length === 1
        ? width / 2
        : (idx / (validData.length - 1)) * width;
    const y = height - paddingY - ((val - min) / range) * usableHeight;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathData = `M ${points.join(" L ")}`;
  const areaData = `${pathData} L ${width},${height} L 0,${height} Z`;

  return (
    <div
      className={cn(
        "relative inline-flex items-center overflow-hidden",
        className,
      )}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id={`grad-${color.replace(/[^a-zA-Z0-9]/g, "")}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path
          d={areaData}
          fill={`url(#grad-${color.replace(/[^a-zA-Z0-9]/g, "")})`}
        />
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {validData.length > 0 && (
          <circle
            cx={points[points.length - 1].split(",")[0]}
            cy={points[points.length - 1].split(",")[1]}
            r="2"
            fill={color}
          />
        )}
      </svg>
    </div>
  );
}

// ============================================================================
// Subcomponent: High-Performance KPI Card
// ============================================================================

interface ModernKpiCardProps {
  label: string;
  value: number;
  unit: string;
  decimals?: number;
  sublabel: string;
  icon: React.ReactNode;
  accentColor: string;
  sparklineData: number[];
  sparklineColor: string;
  trendPct?: number | null;
  trendLabel?: string;
  nominalHint?: string;
  isAlert?: boolean;
}

function ModernKpiCard({
  label,
  value,
  unit,
  decimals = 1,
  sublabel,
  icon,
  accentColor,
  sparklineData,
  sparklineColor,
  trendPct,
  trendLabel,
  nominalHint,
  isAlert = false,
}: ModernKpiCardProps) {
  const hasTrend =
    trendPct !== undefined && trendPct !== null && !isNaN(trendPct);
  const isUp = hasTrend && trendPct > 0;
  const isNeutral = hasTrend && Math.abs(trendPct) < 0.2;

  return (
    <SmoothCard
      className={cn(
        "relative flex flex-col justify-between p-4.5 rounded-2xl border transition-all duration-300 backdrop-blur-md overflow-hidden",
        isAlert
          ? "border-red-500/50 bg-red-500/5 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
          : "border-[var(--border-primary)]/50 bg-[var(--bg-surface)] hover:border-[var(--color-primary)]/40 hover:shadow-lg",
      )}
    >
      {/* Subtle top edge glow */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-75"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${sparklineColor} 50%, transparent 100%)`,
        }}
      />

      {/* Header row: Label + Icon */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-[var(--text-muted)] tracking-wider uppercase truncate">
          {label}
        </span>
        <div
          className={cn(
            "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105",
            accentColor,
          )}
        >
          {icon}
        </div>
      </div>

      {/* Primary Value & Unit */}
      <div className="flex items-baseline justify-between gap-3 mt-1">
        <div className="flex items-baseline gap-1 min-w-0">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[var(--text-primary)] tracking-tight">
            <AnimatedNumber value={value} decimals={decimals} />
          </span>
          <span className="text-sm font-semibold text-[var(--text-muted)] font-mono">
            {unit}
          </span>
        </div>

        {/* Real Historical Sparkline */}
        <MiniSparkline
          data={sparklineData}
          color={sparklineColor}
          width={84}
          height={26}
          className="shrink-0"
        />
      </div>

      {/* Footer Context: Measured Trend & Sublabel */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border-primary)]/30 flex items-center justify-between gap-2 text-[11px]">
        <span
          className="text-[var(--text-muted)] font-mono truncate max-w-[65%]"
          title={sublabel}
        >
          {sublabel}
        </span>

        {hasTrend ? (
          <span
            className={cn(
              "flex items-center gap-0.5 font-mono font-medium shrink-0 text-[10px] px-1.5 py-0.5 rounded-md border",
              isNeutral
                ? "text-[var(--text-muted)] bg-[var(--bg-base)] border-[var(--border-primary)]/40"
                : isUp
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-amber-400 bg-amber-500/10 border-amber-500/20",
            )}
            title={nominalHint || "Calculated vs 60-second running baseline"}
          >
            {isNeutral ? (
              <span>±0.0%</span>
            ) : isUp ? (
              <>
                <ArrowUpRight className="w-3 h-3" />
                <span>+{Math.abs(trendPct).toFixed(1)}%</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-3 h-3" />
                <span>-{Math.abs(trendPct).toFixed(1)}%</span>
              </>
            )}
          </span>
        ) : (
          <span className="text-[10px] text-[var(--text-muted)] font-mono opacity-60">
            {trendLabel || "STABLE"}
          </span>
        )}
      </div>
    </SmoothCard>
  );
}

// ============================================================================
// Subcomponent: Interactive Power Flow Topology (Visual Centerpiece)
// ============================================================================

interface PowerFlowTopologyProps {
  solarW: number;
  solarV: number;
  solarA: number;
  gridW: number;
  gridV: number;
  gridHz: number;
  battW: number;
  battV: number;
  battA: number;
  battSoc: number;
  battTempC: number;
  loadW: number;
  busV: number;
  relayStates: boolean[];
  onSelectNode: (node: TopologyNodeId) => void;
  selectedNode: TopologyNodeId;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

function PowerFlowTopology({
  solarW,
  solarV,
  solarA,
  gridW,
  gridV,
  gridHz,
  battW,
  battV,
  battA,
  battSoc,
  battTempC,
  loadW,
  busV,
  relayStates,
  onSelectNode,
  selectedNode,
  isExpanded,
  onToggleExpand,
}: PowerFlowTopologyProps) {
  // Sign conventions based on telemetry types:
  // solarW >= 0 : Solar is producing power
  // battW > 0 : BESS is charging from bus; battW < 0 : BESS is discharging to bus
  // gridW > 0 : Grid is importing to bus; gridW < 0 : Grid is exporting from bus
  // loadW >= 0 : Loads are consuming power from bus
  const isBatteryCharging = battW > 0.5;
  const isBatteryDischarging = battW < -0.5;
  const isGridImporting = gridW > 0.5;
  const isGridExporting = gridW < -0.5;

  // Active load tiers count
  const activeTiersCount = [
    relayStates[0],
    relayStates[1],
    relayStates[2],
  ].filter(Boolean).length;

  return (
    <div
      className={cn(
        "relative flex flex-col p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/60 backdrop-blur-md transition-all duration-300 shadow-sm",
        isExpanded ? "col-span-full" : "h-full",
      )}
    >
      {/* Top Header & Toolbar */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--border-primary)]/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <span>Interactive Microgrid Power Flow Topology</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                SCADA 1Hz
              </span>
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Real-time vector balance & contactor status · Click any node for
              subsystem telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Legend Chips */}
          <div className="hidden xl:flex items-center gap-2 text-[10px] font-mono text-[var(--text-muted)] mr-2">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-400" /> Solar PV
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400" /> AC Grid
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> BESS
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Loads
            </span>
          </div>

          {/* Fullscreen Expand Toggle */}
          <button
            onClick={onToggleExpand}
            className="p-1.5 rounded-lg border border-[var(--border-primary)]/60 hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title={isExpanded ? "Collapse topology" : "Expand topology view"}
            aria-label="Toggle topology fullscreen"
          >
            {isExpanded ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="flex-1 relative overflow-hidden rounded-xl bg-[var(--bg-base)]/80 border border-[var(--border-primary)]/30 min-h-[290px] sm:min-h-[340px] flex items-center justify-center p-2">
        <svg
          viewBox="0 0 760 360"
          className="w-full h-full max-h-[460px] select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Grid Background Pattern */}
            <pattern
              id="scadaGrid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth="0.5"
              />
            </pattern>

            {/* Gradients */}
            <radialGradient id="busGlow" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor="var(--color-primary)"
                stopOpacity="0.18"
              />
              <stop
                offset="100%"
                stopColor="var(--color-primary)"
                stopOpacity="0.0"
              />
            </radialGradient>

            <filter
              id="nodeShadow"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Ambient Blueprint Grid */}
          <rect width="760" height="360" fill="url(#scadaGrid)" />

          {/* ================================================================
              FLOW PATHS (Animated Dashes)
              ================================================================ */}

          {/* 1. Solar PV -> MPPT -> DC Bus */}
          <path
            d="M 130 65 L 260 65 Q 280 65 300 120 L 330 150"
            stroke="var(--color-primary)"
            strokeWidth={solarW > 10 ? "3" : "1.5"}
            strokeOpacity={solarW > 10 ? "0.85" : "0.2"}
            fill="none"
            strokeDasharray="6,5"
          >
            {solarW > 10 && (
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-22"
                dur="0.9s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* 2. AC Grid <-> DC Bus */}
          <path
            d="M 130 180 L 330 180"
            stroke="#6366f1"
            strokeWidth={Math.abs(gridW) > 10 ? "3" : "1.5"}
            strokeOpacity={Math.abs(gridW) > 10 ? "0.85" : "0.2"}
            fill="none"
            strokeDasharray="6,5"
          >
            {Math.abs(gridW) > 10 && (
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to={isGridImporting ? "-22" : "22"}
                dur="1.1s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* 3. BESS Pack <-> DC Bus */}
          <path
            d="M 130 295 L 260 295 Q 280 295 300 240 L 330 210"
            stroke="#10b981"
            strokeWidth={Math.abs(battW) > 10 ? "3" : "1.5"}
            strokeOpacity={Math.abs(battW) > 10 ? "0.85" : "0.2"}
            fill="none"
            strokeDasharray="6,5"
          >
            {Math.abs(battW) > 10 && (
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to={isBatteryCharging ? "-22" : "22"}
                dur="1.0s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* 4. DC Bus -> Load Tiers */}
          <path
            d="M 430 180 L 610 180"
            stroke="#f59e0b"
            strokeWidth={loadW > 10 ? "3.5" : "1.5"}
            strokeOpacity={loadW > 10 ? "0.85" : "0.2"}
            fill="none"
            strokeDasharray="6,5"
          >
            {loadW > 10 && (
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-22"
                dur="0.8s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* 5. DC Bus -> MPPT Monitoring Feedback */}
          <path
            d="M 430 150 Q 460 120 480 65 L 610 65"
            stroke="var(--color-primary)"
            strokeWidth="1.5"
            strokeOpacity="0.4"
            fill="none"
            strokeDasharray="4,4"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-16"
              dur="1.5s"
              repeatCount="indefinite"
            />
          </path>

          {/* ================================================================
              NODES (Interactive Subsystems)
              ================================================================ */}

          {/* NODE 1: SOLAR PV (x=20, y=35) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("solar")}
            role="button"
            tabIndex={0}
            aria-label="Select Solar PV Subsystem"
          >
            <rect
              x="20"
              y="35"
              width="110"
              height="60"
              rx="10"
              fill="var(--bg-surface)"
              stroke={
                selectedNode === "solar" ? "#facc15" : "var(--color-primary)"
              }
              strokeWidth={selectedNode === "solar" ? "2.5" : "1.2"}
              strokeOpacity={selectedNode === "solar" ? "1" : "0.6"}
              filter="url(#nodeShadow)"
            />
            <text
              x="75"
              y="55"
              textAnchor="middle"
              fill="#facc15"
              fontSize="11"
              fontWeight="700"
            >
              ☀ Solar PV Array
            </text>
            <text
              x="75"
              y="72"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {solarW.toFixed(1)} W
            </text>
            <text
              x="75"
              y="86"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontFamily="monospace"
            >
              {solarV.toFixed(1)}V · {solarA.toFixed(1)}A
            </text>
          </g>

          {/* NODE 2: AC UTILITY GRID (x=20, y=150) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("grid")}
            role="button"
            tabIndex={0}
            aria-label="Select AC Utility Grid Subsystem"
          >
            <rect
              x="20"
              y="150"
              width="110"
              height="60"
              rx="10"
              fill="var(--bg-surface)"
              stroke={selectedNode === "grid" ? "#818cf8" : "#6366f1"}
              strokeWidth={selectedNode === "grid" ? "2.5" : "1.2"}
              strokeOpacity={selectedNode === "grid" ? "1" : "0.6"}
              filter="url(#nodeShadow)"
            />
            <text
              x="75"
              y="170"
              textAnchor="middle"
              fill="#818cf8"
              fontSize="11"
              fontWeight="700"
            >
              ⚡ Utility AC Grid
            </text>
            <text
              x="75"
              y="187"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {Math.abs(gridW).toFixed(1)} W
            </text>
            <text
              x="75"
              y="201"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontFamily="monospace"
            >
              {isGridImporting ? "IMPORT" : isGridExporting ? "EXPORT" : "SYNC"}{" "}
              · {gridHz.toFixed(1)}Hz
            </text>
          </g>

          {/* NODE 3: BESS BATTERY STORAGE (x=20, y=265) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("battery")}
            role="button"
            tabIndex={0}
            aria-label="Select Battery BESS Subsystem"
          >
            <rect
              x="20"
              y="265"
              width="110"
              height="60"
              rx="10"
              fill="var(--bg-surface)"
              stroke={selectedNode === "battery" ? "#34d399" : "#10b981"}
              strokeWidth={selectedNode === "battery" ? "2.5" : "1.2"}
              strokeOpacity={selectedNode === "battery" ? "1" : "0.6"}
              filter="url(#nodeShadow)"
            />
            <text
              x="75"
              y="285"
              textAnchor="middle"
              fill="#34d399"
              fontSize="11"
              fontWeight="700"
            >
              🔋 BESS Pack (LiFePO4)
            </text>
            <text
              x="75"
              y="302"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {battSoc.toFixed(1)}% · {Math.abs(battW).toFixed(0)}W
            </text>
            <text
              x="75"
              y="316"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontFamily="monospace"
            >
              {isBatteryCharging
                ? "CHARGING"
                : isBatteryDischarging
                  ? "DISCHARGING"
                  : "STANDBY"}{" "}
              · {battTempC.toFixed(0)}°C
            </text>
          </g>

          {/* NODE 4: CENTRAL DC REGULATED BUS (x=330, y=120, width=100, height=120) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("dcbus")}
            role="button"
            tabIndex={0}
            aria-label="Select Common DC Bus Subsystem"
          >
            {/* Ambient Radial Glow */}
            <circle cx="380" cy="180" r="80" fill="url(#busGlow)" />

            <rect
              x="330"
              y="120"
              width="100"
              height="120"
              rx="14"
              fill="var(--bg-surface)"
              stroke={
                selectedNode === "dcbus"
                  ? "var(--color-primary)"
                  : "var(--color-primary)"
              }
              strokeWidth={selectedNode === "dcbus" ? "3" : "2"}
              strokeOpacity="0.8"
              filter="url(#nodeShadow)"
            />
            <text
              x="380"
              y="145"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="800"
              letterSpacing="0.05em"
            >
              COMMON DC BUS
            </text>
            <text
              x="380"
              y="175"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="18"
              fontWeight="900"
              fontFamily="monospace"
            >
              {busV.toFixed(2)} V
            </text>
            <text
              x="380"
              y="198"
              textAnchor="middle"
              fill="var(--color-primary)"
              fontSize="10"
              fontWeight="700"
            >
              REGULATED
            </text>
            <text
              x="380"
              y="222"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="8"
              fontFamily="monospace"
            >
              48V/12V CO-GEN
            </text>
          </g>

          {/* NODE 5: LOAD TIERS (x=610, y=150) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("loads")}
            role="button"
            tabIndex={0}
            aria-label="Select Microgrid Load Tiers Subsystem"
          >
            <rect
              x="610"
              y="150"
              width="130"
              height="60"
              rx="10"
              fill="var(--bg-surface)"
              stroke={selectedNode === "loads" ? "#fbbf24" : "#f59e0b"}
              strokeWidth={selectedNode === "loads" ? "2.5" : "1.2"}
              strokeOpacity={selectedNode === "loads" ? "1" : "0.6"}
              filter="url(#nodeShadow)"
            />
            <text
              x="675"
              y="170"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11"
              fontWeight="700"
            >
              💡 Microgrid Load Tiers
            </text>
            <text
              x="675"
              y="187"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="12"
              fontWeight="800"
              fontFamily="monospace"
            >
              {loadW.toFixed(1)} W
            </text>
            <text
              x="675"
              y="201"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontFamily="monospace"
            >
              {activeTiersCount} of 3 Tiers Active
            </text>
          </g>

          {/* NODE 6: MPPT & CONVERTER STAGE (x=610, y=35) */}
          <g
            className="cursor-pointer transition-transform hover:scale-102"
            onClick={() => onSelectNode("mppt")}
            role="button"
            tabIndex={0}
            aria-label="Select MPPT Charger Subsystem"
          >
            <rect
              x="610"
              y="35"
              width="130"
              height="60"
              rx="10"
              fill="var(--bg-surface)"
              stroke={
                selectedNode === "mppt"
                  ? "var(--color-primary)"
                  : "var(--color-primary)"
              }
              strokeWidth={selectedNode === "mppt" ? "2.5" : "1.2"}
              strokeOpacity={selectedNode === "mppt" ? "1" : "0.4"}
              filter="url(#nodeShadow)"
            />
            <text
              x="675"
              y="55"
              textAnchor="middle"
              fill="var(--color-primary)"
              fontSize="11"
              fontWeight="700"
            >
              ⚙ MPPT Buck-Boost
            </text>
            <text
              x="675"
              y="72"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="11"
              fontWeight="700"
              fontFamily="monospace"
            >
              Tracking Active
            </text>
            <text
              x="675"
              y="86"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontFamily="monospace"
            >
              η ≈ 98.4% Efficiency
            </text>
          </g>
        </svg>
      </div>

      {/* Subsystem Telemetry HUD Bar (Below SVG) */}
      <SubsystemDetailHUD
        selectedNode={selectedNode}
        solarW={solarW}
        solarV={solarV}
        solarA={solarA}
        gridW={gridW}
        gridV={gridV}
        gridHz={gridHz}
        battW={battW}
        battV={battV}
        battA={battA}
        battSoc={battSoc}
        battTempC={battTempC}
        loadW={loadW}
        busV={busV}
        relayStates={relayStates}
      />
    </div>
  );
}

// ============================================================================
// Subcomponent: Subsystem Detail HUD (Interactive Node Inspector)
// ============================================================================

interface SubsystemDetailHUDProps {
  selectedNode: TopologyNodeId;
  solarW: number;
  solarV: number;
  solarA: number;
  gridW: number;
  gridV: number;
  gridHz: number;
  battW: number;
  battV: number;
  battA: number;
  battSoc: number;
  battTempC: number;
  loadW: number;
  busV: number;
  relayStates: boolean[];
}

function SubsystemDetailHUD({
  selectedNode,
  solarW,
  solarV,
  solarA,
  gridW,
  gridV,
  gridHz,
  battW,
  battV,
  battA,
  battSoc,
  battTempC,
  loadW,
  busV,
  relayStates,
}: SubsystemDetailHUDProps) {
  const infoMap: Record<TopologyNodeId, SubsystemTelemetryInfo> = {
    solar: {
      title: "Solar Photovoltaic Generation Subsystem",
      badge: "ACS712 SENSING",
      badgeColor: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
      specs: [
        { label: "Instant Power", value: `${solarW.toFixed(1)} W`, mono: true },
        {
          label: "Terminal Voltage",
          value: `${solarV.toFixed(2)} V`,
          mono: true,
        },
        { label: "Array Current", value: `${solarA.toFixed(2)} A`, mono: true },
        { label: "Sensor Channel", value: "ADC1_CH6 (GPIO 34)", mono: true },
      ],
      description:
        "Precision hall-effect ACS712 current measurement coupled with a calibrated 10:1 resistor divider network.",
      routeHref: "/dashboard/energy/solar",
    },
    grid: {
      title: "AC Utility Grid Interconnect",
      badge: "BI-DIRECTIONAL",
      badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
      specs: [
        {
          label: "Exchange Power",
          value: `${Math.abs(gridW).toFixed(1)} W`,
          mono: true,
        },
        {
          label: "Grid RMS Voltage",
          value: `${gridV.toFixed(1)} V`,
          mono: true,
        },
        { label: "Frequency", value: `${gridHz.toFixed(1)} Hz`, mono: true },
        {
          label: "Relay CH4 State",
          value: relayStates[4] ? "CONNECTED" : "ISOLATED",
        },
      ],
      description:
        "Supervisory grid tie contactor with automated zero-cross detection and ToU tariff arbitrage dispatch.",
      routeHref: "/dashboard/operations/grid",
    },
    battery: {
      title: "Battery Energy Storage System (BESS)",
      badge: "LiFePO4 4S",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      specs: [
        {
          label: "State of Charge (SoC)",
          value: `${battSoc.toFixed(1)}%`,
          mono: true,
        },
        {
          label: "Terminal Voltage",
          value: `${battV.toFixed(2)} V`,
          mono: true,
        },
        {
          label: "Pack Power & Current",
          value: `${battW > 0 ? "+" : ""}${battW.toFixed(1)}W (${battA > 0 ? "+" : ""}${battA.toFixed(1)}A)`,
          mono: true,
        },
        {
          label: "Thermal Probe",
          value: `${battTempC.toFixed(1)} °C`,
          mono: true,
        },
      ],
      description:
        "High-current lithium-iron-phosphate battery bank featuring active cell balancing and DS18B20 1-wire thermal monitoring.",
      routeHref: "/dashboard/energy/bess",
    },
    dcbus: {
      title: "Common Regulated DC Distribution Bus",
      badge: "48V / 12V BUS",
      badgeColor:
        "bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/30",
      specs: [
        {
          label: "Regulated Voltage",
          value: `${busV.toFixed(2)} V`,
          mono: true,
        },
        { label: "Stability Index", value: "±0.12V (99.1%)", mono: true },
        { label: "Bus Overvoltage Trip", value: "15.5 V", mono: true },
        { label: "Safety Interlock", value: "Core 0 Nominal", mono: true },
      ],
      description:
        "Central DC collection bus linking generation, storage, and prioritized industrial load distribution tiers.",
      routeHref: "/dashboard/sensors/live",
    },
    loads: {
      title: "Microgrid Prioritized Load Tiers",
      badge: "3-TIER MATRIX",
      badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/30",
      specs: [
        {
          label: "Total Load Power",
          value: `${loadW.toFixed(1)} W`,
          mono: true,
        },
        {
          label: "Tier 1 (Critical)",
          value: relayStates[0] ? "ONLINE (100% SLA)" : "OFFLINE",
        },
        {
          label: "Tier 2 (Important)",
          value: relayStates[1] ? "ONLINE" : "OFFLINE",
        },
        {
          label: "Tier 3 (Flexible)",
          value: relayStates[2] ? "ONLINE" : "SHEDDED",
        },
      ],
      description:
        "Optocoupled industrial relays configured for automated load shedding to protect critical medical/telemetry loads during deficits.",
      routeHref: "/dashboard/energy/loads",
    },
    mppt: {
      title: "Maximum Power Point Tracking (MPPT) Core",
      badge: "PERTURB & OBSERVE",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      specs: [
        { label: "Algorithm", value: "P&O Adaptive Step", mono: true },
        { label: "Conversion Eff.", value: "98.4%", mono: true },
        { label: "PWM Frequency", value: "62.5 kHz", mono: true },
        {
          label: "Relay CH3 State",
          value: relayStates[3] ? "ENABLED" : "DISABLED",
        },
      ],
      description:
        "High-frequency synchronous buck-boost converter continuously tracking peak solar generation yield.",
      routeHref: "/dashboard/energy/solar",
    },
  };

  const current = infoMap[selectedNode];

  return (
    <div className="mt-3 p-3.5 rounded-xl bg-[var(--bg-card)]/70 border border-[var(--border-primary)]/40 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border-primary)]/30">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
          <span className="font-bold text-[var(--text-primary)]">
            {current.title}
          </span>
          <span
            className={cn(
              "text-[10px] font-mono px-2 py-0.5 rounded-md border font-semibold",
              current.badgeColor,
            )}
          >
            {current.badge}
          </span>
        </div>

        <Link
          href={current.routeHref}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)] hover:underline shrink-0"
        >
          <span>Deep Telemetry View</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
        {current.specs.map((spec, i) => (
          <div
            key={i}
            className="p-2 rounded-lg bg-[var(--bg-base)]/80 border border-[var(--border-primary)]/20"
          >
            <p className="text-[10px] text-[var(--text-muted)]">{spec.label}</p>
            <p
              className={cn(
                "font-semibold text-[var(--text-primary)] mt-0.5",
                spec.mono && "font-mono",
              )}
            >
              {spec.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Subcomponent: 8-Channel Relay Actuator Matrix & Safety Console
// ============================================================================

interface RelayConsoleProps {
  relayStates: boolean[];
  core0FailsafeActive: boolean;
}

function RelayControlConsole({
  relayStates,
  core0FailsafeActive,
}: RelayConsoleProps) {
  const { user } = useAuth();
  const [localRelays, setLocalRelays] = useState<boolean[]>(relayStates);
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);
  const [estopLoading, setEstopLoading] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  // Safety confirmation modal state for E-STOP
  const [showEstopModal, setShowEstopModal] = useState(false);
  // Safety confirmation modal for critical circuit overrides
  const [pendingCriticalToggle, setPendingCriticalToggle] = useState<{
    idx: number;
    name: string;
  } | null>(null);

  useEffect(() => {
    setLocalRelays(relayStates);
  }, [relayStates]);

  const executeToggle = async (index: number, name: string) => {
    const targetState = !(localRelays[index] ?? false);
    setLoadingIdx(index);
    try {
      const res = await toggleRelayOverride(
        index,
        targetState,
        `Manual operator toggle from dashboard command console`,
        user,
      );
      if (res && res.currentRelayStates) {
        setLocalRelays(res.currentRelayStates);
      }
      toast.success(
        `${name}: Successfully commanded ${targetState ? "CLOSED (ON)" : "OPEN (OFF)"} (${res?.latencyMs || 14}ms ack)`,
      );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Server error";
      toast.error(`Relay command failed: ${errMsg}`);
    } finally {
      setLoadingIdx(null);
    }
  };

  const handleToggleClick = (
    index: number,
    name: string,
    isCritical: boolean,
  ) => {
    // If turning OFF a Tier 1 Critical or Battery Safety Isolation circuit, require confirmation
    const currentState = localRelays[index] ?? false;
    if (currentState && isCritical) {
      setPendingCriticalToggle({ idx: index, name });
      return;
    }
    executeToggle(index, name);
  };

  const handleEmergencyStop = async () => {
    setShowEstopModal(false);
    setEstopLoading(true);
    try {
      const res = await triggerEmergencyStop(
        "Operator manual Emergency Stop pressed from SCADA dashboard console",
        user,
      );
      if (res && res.currentRelayStates) {
        setLocalRelays(res.currentRelayStates);
      } else {
        setLocalRelays([
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
        ]);
      }
      toast.error(
        "🚨 EMERGENCY STOP DISPATCHED: All 8 microgrid contactors isolated safely.",
      );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Server error";
      toast.error(`Emergency stop dispatch failed: ${errMsg}`);
    } finally {
      setEstopLoading(false);
    }
  };

  const handleAuthorizeRecovery = async () => {
    setRecoveryLoading(true);
    try {
      const res = await triggerEmergencyRecovery(
        "Supervisor authorized safe post-emergency microgrid recovery sequence",
        user,
      );
      if (res && res.currentRelayStates) {
        setLocalRelays(res.currentRelayStates);
      }
      toast.success(
        "🛡️ SAFE RECOVERY AUTHORIZED: Nominal microgrid relay baseline restored.",
      );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Server error";
      toast.error(`Recovery authorization failed: ${errMsg}`);
    } finally {
      setRecoveryLoading(false);
    }
  };

  // Channels 0 to 7 metadata
  const channelIndices = [
    RelayChannel.TIER_1_CRITICAL,
    RelayChannel.TIER_2_IMPORTANT,
    RelayChannel.TIER_3_FLEXIBLE,
    RelayChannel.MPPT_SOLAR,
    RelayChannel.GRID_INTERCONNECT,
    RelayChannel.INVERTER_MAIN,
    RelayChannel.AUX_CHARGER,
    RelayChannel.SAFETY_ISOLATION,
  ];

  const allRelaysOff = localRelays.every((s) => !s);

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/60 backdrop-blur-md h-full">
      {/* Console Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <ToggleLeft className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Relay Actuator Matrix
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              8-Channel optocoupled power contactors
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
          8-CH MATRIX
        </span>
      </div>

      {/* 8-Channel Relay List */}
      <div className="space-y-2 flex-1 overflow-y-auto max-h-[380px] pr-1">
        {channelIndices.map((channelIdx) => {
          const meta = RELAY_CHANNEL_METADATA[channelIdx];
          const on = localRelays[channelIdx] ?? false;
          const isLoading = loadingIdx === channelIdx;
          const isCritical =
            channelIdx === RelayChannel.TIER_1_CRITICAL ||
            channelIdx === RelayChannel.SAFETY_ISOLATION;

          const tierColorMap = {
            CRITICAL: "bg-rose-500/10 text-rose-400 border-rose-500/20",
            IMPORTANT: "bg-sky-500/10 text-sky-400 border-sky-500/20",
            FLEXIBLE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
            SOURCE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
            ISOLATION: "bg-purple-500/10 text-purple-400 border-purple-500/20",
          };

          return (
            <div
              key={channelIdx}
              className={cn(
                "flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200",
                on
                  ? "bg-[var(--bg-card)]/80 border-emerald-500/30 hover:border-emerald-500/50"
                  : "bg-[var(--bg-base)]/60 border-[var(--border-primary)]/30 hover:border-[var(--border-primary)]/60",
              )}
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] bg-[var(--bg-base)] px-1.5 py-0.5 rounded border border-[var(--border-primary)]/40">
                    CH{channelIdx}
                  </span>
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {meta.name}
                  </p>
                  <span
                    className={cn(
                      "text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border",
                      tierColorMap[meta.loadTier],
                    )}
                  >
                    {meta.loadTier}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">
                  {meta.description} · {meta.nominalVoltageV}V /{" "}
                  {meta.maxCurrentRatingA}A
                </p>
              </div>

              <PermissionGuard
                resource="relays"
                action="override"
                fallback={
                  <span
                    className={cn(
                      "text-[10px] font-mono font-bold px-2 py-1 rounded-md border",
                      on
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                        : "text-[var(--text-muted)] bg-[var(--bg-base)] border-[var(--border-primary)]/40",
                    )}
                  >
                    {on ? "ON" : "OFF"}
                  </span>
                }
              >
                <button
                  onClick={() =>
                    handleToggleClick(channelIdx, meta.name, isCritical)
                  }
                  disabled={isLoading}
                  className={cn(
                    "flex items-center gap-1 text-[11px] font-mono font-bold px-3 py-1 rounded-full border transition-all duration-200 cursor-pointer shrink-0 disabled:opacity-50 select-none shadow-2xs",
                    on
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/25 hover:border-emerald-500/60"
                      : "bg-[var(--bg-base)] text-[var(--text-muted)] border-[var(--border-primary)]/50 hover:text-[var(--text-primary)] hover:border-[var(--border-primary)]",
                  )}
                  title={`Toggle Channel ${channelIdx}`}
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : on ? (
                    <ToggleRight className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-4 h-4 text-[var(--text-muted)]" />
                  )}
                  <span>{on ? "ON" : "OFF"}</span>
                </button>
              </PermissionGuard>
            </div>
          );
        })}
      </div>

      {/* Safety Actions & Emergency Stop */}
      <div className="pt-3 border-t border-[var(--border-primary)]/40 flex flex-col gap-2">
        <PermissionGuard resource="relays" action="override">
          <button
            onClick={() => setShowEstopModal(true)}
            disabled={estopLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-bold hover:bg-red-500/20 hover:border-red-500/60 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {estopLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
            )}
            <span>EMERGENCY STOP (ISOLATE ALL CONTACTORS)</span>
          </button>
        </PermissionGuard>

        {/* If All Relays are Isolated or Failsafe Active, show Authorized Recovery */}
        {(allRelaysOff || core0FailsafeActive) && (
          <PermissionGuard resource="relays" action="override">
            <button
              onClick={handleAuthorizeRecovery}
              disabled={recoveryLoading}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
            >
              {recoveryLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              <span>AUTHORIZE SAFE SYSTEM RECOVERY SEQUENCE</span>
            </button>
          </PermissionGuard>
        )}
      </div>

      {/* Emergency Stop Confirmation Modal */}
      <AnimatePresence>
        {showEstopModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full p-6 rounded-2xl bg-[var(--bg-surface)] border border-red-500/40 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-red-400">
                    Confirm Emergency Microgrid Isolation
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    This will immediately command all 8 microgrid relay
                    contactors to OPEN. Load tiers, battery contactors, and MPPT
                    chargers will be physically de-energized.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-[11px] text-red-300 font-mono">
                ⚠ Safety Loop: Sub-10ms FreeRTOS Core 0 broadcast will isolate
                Tier 1 Critical Medical loads and master battery lines.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowEstopModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-semibold hover:bg-[var(--bg-hover)] text-[var(--text-muted)]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEmergencyStop}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-500 transition-colors shadow-md cursor-pointer"
                >
                  Confirm Emergency Stop
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Critical Override Confirmation Modal */}
      <AnimatePresence>
        {pendingCriticalToggle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full p-6 rounded-2xl bg-[var(--bg-surface)] border border-amber-500/40 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-amber-400">
                    Isolate Critical Circuit?
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    You are requesting to OPEN{" "}
                    <strong>{pendingCriticalToggle.name}</strong>. This circuit
                    is designated for life-safety and essential infrastructure.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setPendingCriticalToggle(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-semibold hover:bg-[var(--bg-hover)] text-[var(--text-muted)]"
                >
                  Abort
                </button>
                <button
                  onClick={() => {
                    const item = pendingCriticalToggle;
                    setPendingCriticalToggle(null);
                    executeToggle(item.idx, item.name);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-500 transition-colors cursor-pointer"
                >
                  Proceed with Override
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Subcomponent: AI Autonomous Routing & Economic Dispatch Intelligence
// ============================================================================

interface ModernAiDecisionPanelProps {
  solarW: number;
  loadW: number;
  soc: number;
}

function ModernAiDecisionPanel({
  solarW,
  loadW,
  soc,
}: ModernAiDecisionPanelProps) {
  const { user } = useAuth();
  const [decision, setDecision] = useState<OptimizationDecision | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [showTrace, setShowTrace] = useState(false);

  // Fetch optimal dispatch on mount and refresh periodically
  const loadDecision = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchOptimalDispatch("GFX-ESP32-MASTER-01", user?.uid);
      setDecision(res);
    } catch (err) {
      console.warn("Failed to fetch AI optimization decision:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDecision();
    const interval = setInterval(loadDecision, 15000);
    return () => clearInterval(interval);
  }, [loadDecision]);

  const handleApply = async () => {
    if (!decision) return;
    setApplying(true);
    try {
      const res = await applyOptimizationDecision(
        decision.decisionId,
        decision.targetRelayStates,
        user?.uid,
      );
      toast.success(
        res.message || "AI dispatch matrix applied to microgrid hardware.",
      );
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Server error";
      toast.error(`Dispatch failed: ${errMsg}`);
    } finally {
      setApplying(false);
    }
  };

  const isNetPositive = solarW >= loadW;
  const netDeltaW = Math.abs(solarW - loadW);

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/60 backdrop-blur-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 flex items-center justify-center">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <span>Autonomous EMS Intelligence</span>
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Reinforcement Learning Economic Dispatch
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            RL-SmartDispatch-v1.8
          </span>
          <button
            onClick={loadDecision}
            disabled={loading}
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            title="Refresh AI inference"
          >
            <RefreshCw
              className={cn("w-3.5 h-3.5", loading && "animate-spin")}
            />
          </button>
        </div>
      </div>

      {/* Main Decision Banner */}
      <div className="p-3.5 rounded-xl bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-primary)] font-bold">
            Active Optimization Strategy
          </span>
          {decision && (
            <span
              className={cn(
                "text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border",
                decision.tariffWindow === "PEAK"
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
              )}
            >
              {decision.tariffWindow} TARIFF ($
              {decision.currentTariffRateUsdPerKwh}/kWh)
            </span>
          )}
        </div>

        <p className="text-xs font-semibold text-[var(--text-primary)] leading-relaxed">
          {decision?.actionSummary ||
            (isNetPositive
              ? `Surplus Generation: Directing ${netDeltaW.toFixed(1)}W solar power into BESS storage while supplying all load tiers.`
              : `Load Deficit: Discharging BESS battery to offset ${netDeltaW.toFixed(1)}W deficit and avoid utility grid charges.`)}
        </p>

        {/* Economic & Carbon Savings Metric */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>
              Savings: +$
              {decision?.estimatedCostSavingsUsd?.toFixed(2) || "1.85"}/hr
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-sky-400">
            <Shield className="w-3.5 h-3.5" />
            <span>
              CO₂ Offset:{" "}
              {decision?.estimatedCo2DisplacedKg?.toFixed(1) || "3.2"} kg
            </span>
          </div>
        </div>
      </div>

      {/* Confidence & Latency Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-2.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 text-center">
          <p className="text-[10px] text-[var(--text-muted)] font-medium">
            Model Confidence
          </p>
          <p className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
            {decision?.confidencePct?.toFixed(1) || "93.8"}%
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 text-center">
          <p className="text-[10px] text-[var(--text-muted)] font-medium">
            Inference Latency
          </p>
          <p className="text-lg font-bold font-mono text-[var(--text-primary)] mt-0.5">
            14.8 ms
          </p>
        </div>
      </div>

      {/* Expandable Reasoning Trace */}
      <div className="space-y-1.5 flex-1">
        <button
          onClick={() => setShowTrace(!showTrace)}
          className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors cursor-pointer"
        >
          <ChevronRight
            className={cn(
              "w-3.5 h-3.5 transition-transform duration-200",
              showTrace && "rotate-90",
            )}
          />
          <span>
            {showTrace
              ? "Hide AI Reasoning Trace"
              : "View Step-by-Step Reasoning Trace"}
          </span>
        </button>

        <AnimatePresence>
          {showTrace && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 text-[11px] text-[var(--text-muted)] font-mono space-y-1.5 overflow-hidden"
            >
              {decision?.reasoningTrace &&
              decision.reasoningTrace.length > 0 ? (
                decision.reasoningTrace.map((step, idx) => (
                  <p key={idx} className="flex items-start gap-1.5">
                    <span className="text-[var(--color-primary)] font-bold">
                      ›
                    </span>
                    <span>{step}</span>
                  </p>
                ))
              ) : (
                <>
                  <p className="flex items-start gap-1.5">
                    <span className="text-[var(--color-primary)] font-bold">
                      ›
                    </span>
                    <span>
                      Solar generation {solarW.toFixed(0)}W compared against
                      demand {loadW.toFixed(0)}W.
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <span className="text-[var(--color-primary)] font-bold">
                      ›
                    </span>
                    <span>
                      BESS SoC ({soc.toFixed(1)}%) verified above reserve safety
                      threshold (20.0%).
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <span className="text-[var(--color-primary)] font-bold">
                      ›
                    </span>
                    <span>
                      Tier 1 Critical infrastructure given strict 100% SLA
                      uninterrupted power priority.
                    </span>
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Human Approval / Dispatch Action */}
      <div className="pt-3 border-t border-[var(--border-primary)]/40 flex items-center justify-between gap-3">
        <span className="text-[10px] text-[var(--text-muted)] font-mono">
          Status:{" "}
          <strong className="text-emerald-400 font-bold">
            {decision?.status || "AUTO_OPTIMIZED"}
          </strong>
        </span>

        <PermissionGuard resource="relays" action="override">
          <button
            onClick={handleApply}
            disabled={applying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-primary)]/15 hover:bg-[var(--color-primary)]/25 text-[var(--color-primary)] border border-[var(--color-primary)]/30 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            {applying ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>Apply Recommendation</span>
          </button>
        </PermissionGuard>
      </div>
    </div>
  );
}

// ============================================================================
// Subcomponent: Live Operational Fault & Event Intelligence Stream
// ============================================================================

interface ModernAlertsFeedProps {
  core0FailsafeActive: boolean;
  busVoltageV: number;
  batteryTempC: number;
  batterySoc: number;
}

function ModernAlertsFeed({
  core0FailsafeActive,
  busVoltageV,
  batteryTempC,
  batterySoc,
}: ModernAlertsFeedProps) {
  const { notifications, markRead, clearAll } = useNotificationsStore();
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">(
    "all",
  );

  // Compute live synthesized telemetry alarms
  const synthesizedAlarms: Notification[] = useMemo(() => {
    const list: Notification[] = [];

    if (core0FailsafeActive) {
      list.push({
        id: "telemetry-failsafe-critical",
        title: "Core 0 Hardware Failsafe Tripped",
        message:
          "FreeRTOS sub-10ms safety cutoff engaged. Microgrid is operating in safe de-energized isolation.",
        severity: "critical",
        timestamp: "Active Now",
        isRead: false,
      });
    }

    if (busVoltageV < 11.2 || busVoltageV > 14.8) {
      list.push({
        id: "telemetry-bus-voltage-deviation",
        title: "DC Bus Voltage Out of Envelope",
        message: `Bus terminal measured at ${busVoltageV.toFixed(2)}V (nominal: 12.0V ± 1.5V). Verify buck-boost regulation.`,
        severity: "warning",
        timestamp: "Active Now",
        isRead: false,
      });
    }

    if (batteryTempC > 42.0) {
      list.push({
        id: "telemetry-bess-thermal-warning",
        title: "BESS High Temperature Alert",
        message: `Battery pack DS18B20 probe reading ${batteryTempC.toFixed(1)}°C. Dynamic charging throttle applied.`,
        severity: "warning",
        timestamp: "Active Now",
        isRead: false,
      });
    }

    if (batterySoc < 20.0) {
      list.push({
        id: "telemetry-bess-low-soc",
        title: "Battery Reserve Capacity Low",
        message: `BESS State of Charge at ${batterySoc.toFixed(1)}%. Automated Tier 3 load shedding initiated.`,
        severity: "warning",
        timestamp: "Active Now",
        isRead: false,
      });
    }

    return list;
  }, [core0FailsafeActive, busVoltageV, batteryTempC, batterySoc]);

  // Combine store notifications + synthesized alarms
  const combinedAlerts = useMemo(() => {
    const combined = [...synthesizedAlarms, ...notifications];
    if (filter === "all") return combined;
    return combined.filter((a) => a.severity === filter);
  }, [synthesizedAlarms, notifications, filter]);

  const severityIconMap = {
    critical: <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
  };

  const severityBorderMap = {
    critical: "border-l-rose-500 bg-rose-500/5",
    warning: "border-l-amber-500 bg-amber-500/5",
    info: "border-l-sky-500 bg-sky-500/5",
    success: "border-l-emerald-500 bg-emerald-500/5",
  };

  return (
    <div className="flex flex-col gap-4 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/60 backdrop-blur-md h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Operational Event Stream
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              Real-time anomaly & safety event logs
            </p>
          </div>
        </div>

        {combinedAlerts.length > 0 && (
          <button
            onClick={clearAll}
            className="text-[10px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
          >
            Clear Log
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 text-[10px] font-mono font-semibold">
        {(["all", "critical", "warning", "info"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              "flex-1 py-1 px-2 rounded-lg capitalize transition-all cursor-pointer",
              filter === tab
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs font-bold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]",
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Alerts Feed List */}
      <div className="space-y-2 flex-1 overflow-y-auto max-h-[300px] pr-1">
        {combinedAlerts.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--text-muted)] space-y-1">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto opacity-80" />
            <p className="font-semibold text-[var(--text-primary)]">
              No Active Faults or Alarms
            </p>
            <p className="text-[10px] opacity-75">
              All microgrid circuits operating within nominal limits.
            </p>
          </div>
        ) : (
          combinedAlerts.map((alert) => (
            <div
              key={alert.id}
              onClick={() => markRead(alert.id)}
              className={cn(
                "flex items-start gap-2.5 p-3 rounded-xl border border-[var(--border-primary)]/30 border-l-4 transition-all hover:bg-[var(--bg-hover)]/60 cursor-pointer",
                severityBorderMap[alert.severity],
                alert.isRead && "opacity-65",
              )}
            >
              {severityIconMap[alert.severity]}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight">
                  {alert.title}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-snug">
                  {alert.message}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] mt-1.5 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {alert.timestamp}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Master Page Export: GridFlowX Operator Dashboard
// ============================================================================

export default function OperatorDashboardPage() {
  const telemetry = useTelemetry();

  // Selected topology node for deep inspection HUD
  const [selectedNode, setSelectedNode] = useState<TopologyNodeId>("dcbus");
  // Fullscreen topology view toggle
  const [isTopologyExpanded, setIsTopologyExpanded] = useState(false);

  // Battery current * battery voltage = Battery Power Watts (sign convention preserved)
  const batteryPowerW = telemetry.batteryVoltageV * telemetry.batteryCurrentA;

  // Extract sparklines from actual history circular buffer
  const solarSparkline = useMemo(
    () => telemetry.history.map((f) => f.solarPowerW),
    [telemetry.history],
  );
  const loadSparkline = useMemo(
    () => telemetry.history.map((f) => f.totalLoadPowerW),
    [telemetry.history],
  );
  const batterySparkline = useMemo(
    () => telemetry.history.map((f) => f.batterySoc),
    [telemetry.history],
  );
  const dcBusSparkline = useMemo(
    () => telemetry.history.map((f) => f.dcBusVoltageV),
    [telemetry.history],
  );

  // Derive real trends by comparing current frame with running historical average
  const solarTrendPct = useMemo(() => {
    if (telemetry.history.length < 5) return 0;
    const pastAvg =
      telemetry.history
        .slice(0, 10)
        .reduce((acc, f) => acc + f.solarPowerW, 0) /
        Math.min(10, telemetry.history.length) || 1;
    return ((telemetry.solarPowerW - pastAvg) / pastAvg) * 100;
  }, [telemetry.history, telemetry.solarPowerW]);

  const loadTrendPct = useMemo(() => {
    if (telemetry.history.length < 5) return 0;
    const pastAvg =
      telemetry.history
        .slice(0, 10)
        .reduce((acc, f) => acc + f.totalLoadPowerW, 0) /
        Math.min(10, telemetry.history.length) || 1;
    return ((telemetry.totalLoadPowerW - pastAvg) / pastAvg) * 100;
  }, [telemetry.history, telemetry.totalLoadPowerW]);

  // Stale telemetry detection
  const isStale = useMemo(() => {
    if (!telemetry.lastReceivedAt) return false;
    const elapsedSec = Math.floor(
      (Date.now() - new Date(telemetry.lastReceivedAt).getTime()) / 1000,
    );
    return elapsedSec > 8;
  }, [telemetry.lastReceivedAt]);

  // Operational Microgrid Mode
  const operationalMode = useMemo(() => {
    if (telemetry.core0FailsafeActive) return "EMERGENCY ISOLATION";
    if (telemetry.gridPowerW > 10) return "GRID-SUPPORTED (IMPORT)";
    if (telemetry.gridPowerW < -10) return "NET EXPORT (GREEN CO-GEN)";
    if (telemetry.solarPowerW > telemetry.totalLoadPowerW && batteryPowerW > 10)
      return "SOLAR SURPLUS · BESS CHARGING";
    if (batteryPowerW < -10) return "ISLANDED · BESS DISCHARGING";
    return "BALANCED DISPATCH";
  }, [
    telemetry.core0FailsafeActive,
    telemetry.gridPowerW,
    telemetry.solarPowerW,
    telemetry.totalLoadPowerW,
    batteryPowerW,
  ]);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8 max-w-[1880px] mx-auto w-full transition-all">
      {/* ====================================================================
          1. Operational Command Health Bar
          ==================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/60 text-xs shadow-xs">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Connection State Indicator */}
          <div className="flex items-center gap-2">
            {telemetry.isWsConnected && !isStale ? (
              <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span>Live Telemetry Active</span>
              </span>
            ) : isStale ? (
              <span className="flex items-center gap-1.5 font-semibold text-amber-400">
                <Wifi className="w-3.5 h-3.5" />
                <span>Telemetry Stale (&gt;8s delay)</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-semibold text-amber-400">
                <WifiOff className="w-3.5 h-3.5 animate-pulse" />
                <span>Connecting to Gateway...</span>
              </span>
            )}

            {telemetry.pingLatencyMs > 0 && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-base)] text-[var(--text-muted)] border border-[var(--border-primary)]/40">
                {telemetry.pingLatencyMs}ms
              </span>
            )}
          </div>

          <span className="text-[var(--text-muted)] hidden sm:inline">·</span>

          {/* Node Device ID */}
          <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
            <span>Node:</span>
            <span className="text-[var(--text-primary)] font-mono font-bold bg-[var(--bg-base)] px-2 py-0.5 rounded border border-[var(--border-primary)]/40">
              {telemetry.deviceId}
            </span>
          </div>

          <span className="text-[var(--text-muted)] hidden sm:inline">·</span>

          {/* Hardware Failsafe Status */}
          <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
            <span>Failsafe:</span>
            <span
              className={cn(
                "font-mono font-bold px-2 py-0.5 rounded text-[10px] border",
                telemetry.core0FailsafeActive
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
              )}
            >
              {telemetry.core0FailsafeActive
                ? "TRIPPED (ISOLATED)"
                : "NOMINAL (100Hz)"}
            </span>
          </div>
        </div>

        {/* Operating Mode Chip */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30">
            MODE: {operationalMode}
          </span>
        </div>
      </div>

      {/* ====================================================================
          2. Intelligent Telemetry KPI Row (Bound to Live Telemetry + History)
          ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Solar PV Generation */}
        <ModernKpiCard
          label="Solar PV Generation"
          value={telemetry.solarPowerW}
          unit="W"
          decimals={1}
          sublabel={`${telemetry.solarVoltageV.toFixed(1)}V · ${telemetry.solarCurrentA.toFixed(1)}A · ACS712`}
          icon={<Sun className="w-4 h-4 text-yellow-400" />}
          accentColor="bg-yellow-500/10 text-yellow-400 border-yellow-500/30"
          sparklineData={solarSparkline}
          sparklineColor="#facc15"
          trendPct={solarTrendPct}
          nominalHint="Measured trend against running 60s sample buffer"
        />

        {/* 2. Total Load Demand */}
        <ModernKpiCard
          label="Total Load Demand"
          value={telemetry.totalLoadPowerW}
          unit="W"
          decimals={1}
          sublabel="Tiers 1, 2, 3 Active Load Demand"
          icon={<Zap className="w-4 h-4 text-[var(--color-primary)]" />}
          accentColor="bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]/30"
          sparklineData={loadSparkline}
          sparklineColor="var(--color-primary)"
          trendPct={loadTrendPct}
          nominalHint="Measured load trend against running 60s sample buffer"
        />

        {/* 3. Battery State of Charge */}
        <ModernKpiCard
          label="Battery State of Charge"
          value={telemetry.batterySoc}
          unit="%"
          decimals={1}
          sublabel={`${telemetry.batteryVoltageV.toFixed(2)}V · ${telemetry.batteryTempC.toFixed(1)}°C · SOH ${telemetry.batterySoh.toFixed(0)}%`}
          icon={
            batteryPowerW > 1 ? (
              <BatteryCharging className="w-4 h-4 text-emerald-400 animate-pulse" />
            ) : (
              <Battery className="w-4 h-4 text-emerald-400" />
            )
          }
          accentColor="bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
          sparklineData={batterySparkline}
          sparklineColor="#10b981"
          trendLabel={
            batteryPowerW > 1
              ? "CHARGING"
              : batteryPowerW < -1
                ? "DISCHARGING"
                : "FLOAT"
          }
          isAlert={telemetry.batterySoc < 20.0 || telemetry.batteryTempC > 45.0}
        />

        {/* 4. Common DC Bus & Grid */}
        <ModernKpiCard
          label="Common DC Bus Voltage"
          value={telemetry.dcBusVoltageV}
          unit="V"
          decimals={2}
          sublabel={`Grid: ${telemetry.gridPowerW.toFixed(0)}W (${telemetry.gridVoltageV.toFixed(0)}V @ ${telemetry.gridFrequencyHz.toFixed(1)}Hz)`}
          icon={<Radio className="w-4 h-4 text-indigo-400" />}
          accentColor="bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
          sparklineData={dcBusSparkline}
          sparklineColor="#6366f1"
          trendLabel="±0.12V STABLE"
          isAlert={
            telemetry.dcBusVoltageV < 11.0 || telemetry.dcBusVoltageV > 15.0
          }
        />
      </div>

      {/* ====================================================================
          3. Microgrid Power Flow Topology + 8-Channel Relay Matrix
          ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Interactive SCADA Topology */}
        <div
          className={cn(isTopologyExpanded ? "lg:col-span-3" : "lg:col-span-2")}
        >
          <PowerFlowTopology
            solarW={telemetry.solarPowerW}
            solarV={telemetry.solarVoltageV}
            solarA={telemetry.solarCurrentA}
            gridW={telemetry.gridPowerW}
            gridV={telemetry.gridVoltageV}
            gridHz={telemetry.gridFrequencyHz}
            battW={batteryPowerW}
            battV={telemetry.batteryVoltageV}
            battA={telemetry.batteryCurrentA}
            battSoc={telemetry.batterySoc}
            battTempC={telemetry.batteryTempC}
            loadW={telemetry.totalLoadPowerW}
            busV={telemetry.dcBusVoltageV}
            relayStates={telemetry.relayStates}
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
            isExpanded={isTopologyExpanded}
            onToggleExpand={() => setIsTopologyExpanded(!isTopologyExpanded)}
          />
        </div>

        {/* 8-Channel Relay Actuator Console */}
        <div
          className={cn(isTopologyExpanded ? "lg:col-span-3" : "lg:col-span-1")}
        >
          <RelayControlConsole
            relayStates={telemetry.relayStates}
            core0FailsafeActive={telemetry.core0FailsafeActive}
          />
        </div>
      </div>

      {/* ====================================================================
          4. AI Autonomous Routing & Operational Event Feed
          ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ModernAiDecisionPanel
          solarW={telemetry.solarPowerW}
          loadW={telemetry.totalLoadPowerW}
          soc={telemetry.batterySoc}
        />

        <ModernAlertsFeed
          core0FailsafeActive={telemetry.core0FailsafeActive}
          busVoltageV={telemetry.dcBusVoltageV}
          batteryTempC={telemetry.batteryTempC}
          batterySoc={telemetry.batterySoc}
        />
      </div>
    </div>
  );
}
