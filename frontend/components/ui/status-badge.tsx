'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertTriangle, AlertOctagon, Info, Wifi, WifiOff, Loader2 } from 'lucide-react';

export type SystemStatusType =
  | 'online'
  | 'offline'
  | 'standby'
  | 'fault'
  | 'warning'
  | 'critical'
  | 'connecting'
  | 'idle'
  | 'active'
  | 'ONLINE'
  | 'OFFLINE'
  | 'STANDBY'
  | 'FAULT'
  | 'WARNING'
  | 'CRITICAL'
  | 'CONNECTING'
  | 'IDLE'
  | 'ACTIVE';

interface StatusBadgeProps {
  status: SystemStatusType;
  label?: string;
  className?: string;
  showIcon?: boolean;
  pulse?: boolean;
}

const STATUS_CONFIG: Record<
  string,
  {
    bg: string;
    text: string;
    border: string;
    dotColor: string;
    icon: React.ElementType;
    defaultLabel: string;
    shouldPulse: boolean;
  }
> = {
  online: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/25',
    dotColor: 'bg-emerald-500',
    icon: CheckCircle2,
    defaultLabel: 'ONLINE',
    shouldPulse: false,
  },
  active: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/25',
    dotColor: 'bg-emerald-500',
    icon: CheckCircle2,
    defaultLabel: 'ACTIVE',
    shouldPulse: false,
  },
  idle: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-500/25',
    dotColor: 'bg-blue-500',
    icon: Info,
    defaultLabel: 'IDLE',
    shouldPulse: false,
  },
  standby: {
    bg: 'bg-slate-500/10',
    text: 'text-slate-600 dark:text-slate-400',
    border: 'border-slate-500/25',
    dotColor: 'bg-slate-400',
    icon: Info,
    defaultLabel: 'STANDBY',
    shouldPulse: false,
  },
  warning: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
    dotColor: 'bg-amber-500',
    icon: AlertTriangle,
    defaultLabel: 'WARNING',
    shouldPulse: false,
  },
  connecting: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
    dotColor: 'bg-amber-500',
    icon: Loader2,
    defaultLabel: 'CONNECTING',
    shouldPulse: true,
  },
  fault: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/30',
    dotColor: 'bg-rose-500',
    icon: AlertOctagon,
    defaultLabel: 'FAULT',
    shouldPulse: true,
  },
  critical: {
    bg: 'bg-red-500/15',
    text: 'text-red-600 dark:text-red-400',
    border: 'border-red-500/40',
    dotColor: 'bg-red-500',
    icon: AlertOctagon,
    defaultLabel: 'CRITICAL',
    shouldPulse: true,
  },
  offline: {
    bg: 'bg-zinc-500/10',
    text: 'text-zinc-600 dark:text-zinc-400',
    border: 'border-zinc-500/25',
    dotColor: 'bg-zinc-400',
    icon: WifiOff,
    defaultLabel: 'OFFLINE',
    shouldPulse: false,
  },
};

export function StatusBadge({
  status,
  label,
  className,
  showIcon = true,
  pulse,
}: StatusBadgeProps) {
  const normalizedKey = (status ? String(status).toLowerCase() : 'standby') as keyof typeof STATUS_CONFIG;
  const config = STATUS_CONFIG[normalizedKey] || STATUS_CONFIG.standby;
  const isPulsing = pulse !== undefined ? pulse : config.shouldPulse;
  const IconComponent = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider border transition-colors duration-200 select-none',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full shrink-0',
          config.dotColor,
          isPulsing && 'pulse-critical'
        )}
        aria-hidden="true"
      />
      {showIcon && <IconComponent className={cn('size-3', status === 'connecting' && 'animate-spin')} />}
      <span>{label || config.defaultLabel}</span>
    </span>
  );
}
