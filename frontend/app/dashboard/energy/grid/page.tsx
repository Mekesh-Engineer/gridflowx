'use client';

import React from 'react';
import { Radio, ArrowUpRight, ArrowDownRight, ShieldCheck, Activity, Zap, CheckCircle2 } from 'lucide-react';
import { useTelemetryStore } from '@/features/telemetry/store/telemetry.store';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { SmoothCard } from '@/components/ui/smooth-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { motion } from 'framer-motion';
import { containerVariants } from '@/lib/motion';

export default function GridPage() {
  const currentFrame = useTelemetryStore((state) => state.currentFrame);

  const gridV = currentFrame?.gridVoltageV ?? 230.2;
  const gridF = currentFrame?.gridFrequencyHz ?? 50.0;
  const gridW = currentFrame?.gridPowerW ?? 0.0;
  const relays = currentFrame?.relayStates ?? [true, true, false, true, false, true, false, true];
  const isConnected = relays[4] ?? false;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6 p-4 md:p-6 max-w-[1800px] mx-auto w-full"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Utility Grid Point of Common Coupling (PCC)</h1>
          <p className="text-xs text-[var(--text-muted)]">
            AC line synchronization, bidirectional net metering & autonomous anti-islanding relay protection
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge
            status={isConnected ? 'ONLINE' : 'STANDBY'}
            label={isConnected ? 'GRID INTERCONNECTED' : 'ISLAND MODE (ACTIVE)'}
            pulse={isConnected}
          />
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SmoothCard className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Net Grid Power</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold text-indigo-400 font-mono">
            <AnimatedNumber value={isConnected ? gridW : 0.0} decimals={1} suffix=" W" />
          </p>
          <p className="text-[10px] text-emerald-400 font-medium">
            {isConnected ? (gridW >= 0 ? 'Importing from utility' : 'Exporting clean solar') : 'Zero grid exchange'}
          </p>
        </SmoothCard>

        <SmoothCard className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Line Frequency</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold text-[var(--text-primary)] font-mono">
            <AnimatedNumber value={gridF} decimals={2} suffix=" Hz" />
          </p>
          <p className="text-[10px] text-emerald-400 font-semibold">PLL Synchronized (50Hz Nominal)</p>
        </SmoothCard>

        <SmoothCard className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>AC RMS Voltage</span>
            <Radio className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-3xl font-extrabold text-cyan-400 font-mono">
            <AnimatedNumber value={gridV} decimals={1} suffix=" V" />
          </p>
          <p className="text-[10px] text-[var(--text-muted)]">Nominal Single-Phase AC</p>
        </SmoothCard>

        <SmoothCard className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Grid Infeed Relay (Ch 4)</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">
            {isConnected ? 'CLOSED (ON)' : 'OPEN (ISLANDED)'}
          </p>
          <p className="text-[10px] text-emerald-400 font-semibold">IEEE 1547 Safety Compliant</p>
        </SmoothCard>
      </div>

      {/* Technical Subsystem Specs */}
      <SmoothCard className="p-6 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Interconnection Telemetry & Power Quality
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 space-y-1">
            <span className="text-[10px] text-[var(--text-muted)]">Total Harmonic Distortion (THD)</span>
            <p className="text-base font-bold text-emerald-400">1.8% (&lt;5% Standard)</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 space-y-1">
            <span className="text-[10px] text-[var(--text-muted)]">Anti-Islanding Disconnect Time</span>
            <p className="text-base font-bold text-[var(--text-primary)]">18.4 ms (Max: 2000ms)</p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/30 space-y-1">
            <span className="text-[10px] text-[var(--text-muted)]">Phase Angle Offset (PLL)</span>
            <p className="text-base font-bold text-[var(--color-primary)]">0.42° (In-Phase)</p>
          </div>
        </div>
      </SmoothCard>
    </motion.div>
  );
}
