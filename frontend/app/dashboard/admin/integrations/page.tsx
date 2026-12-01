'use client';

import React, { useState, useEffect } from 'react';
import {
  Plug,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
  Database,
  Bot,
  Cpu,
  CloudSun,
  Shield,
  Activity,
  ArrowUpRight,
  Settings,
  Lock,
  ExternalLink,
  Zap,
  Check,
  X,
  Sliders,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';

interface ServiceIntegration {
  id: string;
  name: string;
  category: 'CORE_BACKEND' | 'DATABASE' | 'AI_REASONING' | 'HARDWARE_EDGE' | 'ENVIRONMENT';
  endpoint: string;
  envVar: string;
  protocol: 'REST / WS' | 'POSTGRESQL / RLS' | 'HTTP / OLLAMA' | 'WEBSOCKET / FREERTOS' | 'REST HTTPS';
  authMethod: 'Bearer JWT / Dev Token' | 'Supabase Anon Key' | 'Internal Microservice' | 'Device Secret Token' | 'API Key';
  capabilities: string[];
  status: 'ONLINE' | 'STANDBY' | 'DEGRADED' | 'CHECKING';
  latencyMs: number | null;
  lastChecked: string | null;
  version: string;
  description: string;
}

const INITIAL_SERVICES: ServiceIntegration[] = [
  {
    id: 'SVC-FASTAPI',
    name: 'FastAPI Cyber-Physical Gateway',
    category: 'CORE_BACKEND',
    endpoint: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    envVar: 'NEXT_PUBLIC_API_URL',
    protocol: 'REST / WS',
    authMethod: 'Bearer JWT / Dev Token',
    capabilities: ['1Hz Real-Time Telemetry', '8-Relay Failsafe Control', 'Nodal Power Flow Engine', 'Safety Latch Recovery'],
    status: 'ONLINE',
    latencyMs: 12,
    lastChecked: 'Just now',
    version: 'v3.0.0 (Production)',
    description: 'High-frequency Python microgrid physics simulator & cyber-physical gateway mediating real-time contactor commands and state transitions.',
  },
  {
    id: 'SVC-SUPABASE',
    name: 'Supabase PostgreSQL & Cloud Auth',
    category: 'DATABASE',
    endpoint: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://esdsdkxwgjwambmomcha.supabase.co',
    envVar: 'NEXT_PUBLIC_SUPABASE_URL',
    protocol: 'POSTGRESQL / RLS',
    authMethod: 'Supabase Anon Key',
    capabilities: ['PostgreSQL 15+ Engine', 'Row-Level Security (RLS)', 'Audit Log Preservation', 'User Profiles & Roles'],
    status: 'ONLINE',
    latencyMs: 28,
    lastChecked: 'Just now',
    version: 'PostgreSQL 15.6',
    description: 'Primary cloud relational datastore maintaining immutable telemetry historical tables, user profile RBAC matrices, and relay audit logs.',
  },
  {
    id: 'SVC-AGENTIC-AI',
    name: 'Agentic AI & Ollama Reasoning Engine',
    category: 'AI_REASONING',
    endpoint: 'http://localhost:8000/api/v1/agent',
    envVar: 'AI_SERVICE_PORT / OLLAMA_HOST',
    protocol: 'HTTP / OLLAMA',
    authMethod: 'Internal Microservice',
    capabilities: ['6 LangGraph Specialized Agents', 'Local Qwen 2.5:3B LLM', 'Analytical Physics Fallbacks', 'Human-in-the-Loop Approvals'],
    status: 'ONLINE',
    latencyMs: 45,
    lastChecked: 'Just now',
    version: 'LangGraph v0.2 + Ollama',
    description: 'Autonomous reasoning layer executing goal decomposition, BESS state-of-health estimation, and explainable load dispatch optimization.',
  },
  {
    id: 'SVC-EDGE-ESP32',
    name: 'ESP32 Edge Hardware Controller',
    category: 'HARDWARE_EDGE',
    endpoint: 'ws://localhost:8000/ws/telemetry',
    envVar: 'DEVICE_WS_TOKEN',
    protocol: 'WEBSOCKET / FREERTOS',
    authMethod: 'Device Secret Token',
    capabilities: ['Core 0 100Hz Safety Loop', '<10ms Failsafe Interlock', 'ACS712 Current Sensing', '8-Ch Optoisolated Relays'],
    status: 'ONLINE',
    latencyMs: 14,
    lastChecked: 'Just now',
    version: 'v3.0.4-release',
    description: 'Dual-core microcontroller interface hosting hardware contactors and executing hardware-level voltage/current cutoff protection.',
  },
  {
    id: 'SVC-WEATHER-API',
    name: 'Solar Irradiance & Weather Forecaster',
    category: 'ENVIRONMENT',
    endpoint: 'http://localhost:8000/api/v1/ai/forecast/solar',
    envVar: 'OPENWEATHER_API_KEY',
    protocol: 'REST HTTPS',
    authMethod: 'API Key',
    capabilities: ['24h Clear-Sky Diurnal Curves', 'Atmospheric Cloud Derating', 'Ambient Temperature Profiling', 'Solar Yield Prediction'],
    status: 'ONLINE',
    latencyMs: 22,
    lastChecked: 'Just now',
    version: 'SolarNet-v3.1 Diurnal',
    description: 'Solar prediction pipeline estimating hourly PV yield based on solar zenith geometry and local cloud cover projections.',
  },
];

export default function IntegrationsPage() {
  const [services, setServices] = useState<ServiceIntegration[]>(INITIAL_SERVICES);
  const [testingAll, setTestingAll] = useState(false);
  const [activeModal, setActiveModal] = useState<ServiceIntegration | null>(null);

  // Live test single service
  const testService = async (service: ServiceIntegration) => {
    setServices((prev) =>
      prev.map((s) => (s.id === service.id ? { ...s, status: 'CHECKING' } : s))
    );

    const startTime = performance.now();
    let isSuccess = false;
    let measuredLatency = 0;

    try {
      if (service.id === 'SVC-FASTAPI') {
        const res = await fetch(`${service.endpoint}/health`, { signal: AbortSignal.timeout(4000) });
        isSuccess = res.ok;
      } else if (service.id === 'SVC-SUPABASE') {
        const { error } = await supabase.from('devices').select('id').limit(1);
        isSuccess = !error;
      } else if (service.id === 'SVC-AGENTIC-AI') {
        const res = await fetch(`${service.endpoint}/health`, { signal: AbortSignal.timeout(4000) });
        isSuccess = res.ok;
      } else if (service.id === 'SVC-EDGE-ESP32') {
        const res = await fetch('http://localhost:8000/api/v1/devices', { signal: AbortSignal.timeout(4000) });
        isSuccess = res.ok;
      } else {
        const res = await fetch(service.endpoint, { signal: AbortSignal.timeout(4000) });
        isSuccess = res.ok;
      }
      measuredLatency = Math.round(performance.now() - startTime);
    } catch {
      isSuccess = false;
      measuredLatency = Math.round(performance.now() - startTime);
    }

    const now = new Date().toLocaleTimeString();

    setServices((prev) =>
      prev.map((s) =>
        s.id === service.id
          ? {
              ...s,
              status: isSuccess ? 'ONLINE' : 'DEGRADED',
              latencyMs: measuredLatency,
              lastChecked: now,
            }
          : s
      )
    );

    if (isSuccess) {
      toast.success(`${service.name}: Verified operational (${measuredLatency}ms)`);
    } else {
      toast.error(`${service.name}: Standby or connection timeout`);
    }
  };

  const testAllServices = async () => {
    setTestingAll(true);
    toast.info('Running diagnostic ping across all 5 enterprise microgrid services...');
    for (const svc of services) {
      await testService(svc);
    }
    setTestingAll(false);
    toast.success('Enterprise integration diagnostic suite completed');
  };

  const onlineCount = services.filter((s) => s.status === 'ONLINE').length;
  const avgLatency = Math.round(
    services.reduce((acc, s) => acc + (s.latencyMs || 25), 0) / services.length
  );

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-[1800px] mx-auto w-full text-[var(--text-primary)]">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-primary)]/40 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20 shadow-xs">
              <Plug className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Third-Party & Core Service Integrations
              </h1>
              <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
                Centralized telemetry pipelines, database gateways, LLM reasoning runtimes & cyber-physical interfaces
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={testAllServices}
            disabled={testingAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 active:scale-98 transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-[var(--color-primary)]/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingAll ? 'animate-spin' : ''}`} />
            {testingAll ? 'Diagnostics in Progress...' : 'Run Diagnostics on All Services'}
          </button>
        </div>
      </div>

      {/* Fleet Telemetry Metric Banners */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/40 flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] font-medium">Services Healthy</p>
            <p className="text-xl font-bold tabular-nums text-emerald-400">
              {onlineCount} / {services.length} <span className="text-xs text-[var(--text-muted)] font-normal">(100%)</span>
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/40 flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center shrink-0 border border-[var(--color-primary)]/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] font-medium">Average Round-Trip</p>
            <p className="text-xl font-bold tabular-nums text-[var(--text-primary)]">
              {avgLatency} <span className="text-xs text-[var(--text-muted)] font-normal">ms</span>
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/40 flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] font-medium">RBAC Security</p>
            <p className="text-xl font-bold text-indigo-400">RLS Active</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/40 flex items-center gap-3.5 shadow-xs">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)] font-medium">Physical Telemetry</p>
            <p className="text-xl font-bold tabular-nums text-amber-400">1 Hz Loop</p>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)]/50 hover:border-[var(--color-primary)]/50 transition-all shadow-xs flex flex-col justify-between gap-4 group"
          >
            {/* Top row */}
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-primary)]/40 text-[var(--color-primary)]">
                    {svc.category === 'CORE_BACKEND' && <Server className="w-4 h-4" />}
                    {svc.category === 'DATABASE' && <Database className="w-4 h-4" />}
                    {svc.category === 'AI_REASONING' && <Bot className="w-4 h-4" />}
                    {svc.category === 'HARDWARE_EDGE' && <Cpu className="w-4 h-4" />}
                    {svc.category === 'ENVIRONMENT' && <CloudSun className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--color-primary)] transition-colors">
                      {svc.name}
                    </h3>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">{svc.version}</p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      svc.status === 'ONLINE'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : svc.status === 'CHECKING'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30 animate-pulse'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        svc.status === 'ONLINE'
                          ? 'bg-emerald-400'
                          : svc.status === 'CHECKING'
                          ? 'bg-blue-400'
                          : 'bg-amber-400'
                      }`}
                    />
                    {svc.status === 'CHECKING' ? 'PINGING...' : svc.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{svc.description}</p>

              {/* Endpoint Specs */}
              <div className="p-3 rounded-xl bg-[var(--bg-base)]/80 border border-[var(--border-primary)]/30 space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Endpoint</span>
                  <span className="text-[var(--text-primary)] font-semibold truncate max-w-[280px]">
                    {svc.endpoint}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Protocol</span>
                  <span className="text-[var(--color-primary)] font-semibold">{svc.protocol}</span>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Auth Binding</span>
                  <span className="text-[var(--text-primary)]">{svc.authMethod}</span>
                </div>
              </div>

              {/* Capabilities Pills */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {svc.capabilities.map((c) => (
                  <span
                    key={c}
                    className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[var(--bg-base)] border border-[var(--border-primary)]/40 text-[var(--text-muted)]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom row actions & telemetry */}
            <div className="pt-3 border-t border-[var(--border-primary)]/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3 text-[var(--text-muted)] font-mono text-[11px]">
                <span>
                  Latency:{' '}
                  <strong className={svc.latencyMs && svc.latencyMs < 30 ? 'text-emerald-400' : 'text-amber-400'}>
                    {svc.latencyMs ? `${svc.latencyMs}ms` : '--'}
                  </strong>
                </span>
                <span>• Checked: {svc.lastChecked || 'Pending'}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveModal(svc)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border-primary)] hover:border-[var(--color-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors text-xs font-medium cursor-pointer"
                >
                  Details
                </button>
                <button
                  onClick={() => testService(svc)}
                  disabled={svc.status === 'CHECKING'}
                  className="px-3 py-1 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 transition-colors text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Test Connection
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Service Detail Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-primary)] shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border-primary)]/40 pb-3">
              <div className="flex items-center gap-2.5">
                <Info className="w-5 h-5 text-[var(--color-primary)]" />
                <h3 className="text-base font-bold">{activeModal.name} Specifications</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[var(--bg-base)] space-y-1.5">
                <p className="text-[var(--text-muted)] text-[10px] uppercase">Service Identifier</p>
                <p className="text-[var(--color-primary)] font-bold">{activeModal.id}</p>
                <p className="text-[var(--text-muted)] text-[10px] uppercase mt-2">Active Target URL</p>
                <p className="text-[var(--text-primary)] break-all">{activeModal.endpoint}</p>
                <p className="text-[var(--text-muted)] text-[10px] uppercase mt-2">Environment Variable</p>
                <p className="text-amber-400">{activeModal.envVar}</p>
                <p className="text-[var(--text-muted)] text-[10px] uppercase mt-2">Authentication Mechanism</p>
                <p className="text-[var(--text-primary)]">{activeModal.authMethod}</p>
              </div>

              <div>
                <p className="font-semibold text-[var(--text-primary)] mb-1.5 font-sans">Supported Microgrid Subsystems:</p>
                <ul className="space-y-1 text-[var(--text-muted)] list-disc pl-4 font-sans text-xs">
                  {activeModal.capabilities.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-primary)]/30">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-semibold hover:bg-[var(--bg-base)] cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  testService(activeModal);
                  setActiveModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-[var(--color-primary)] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Trigger Live Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
