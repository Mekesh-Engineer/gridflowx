"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useNotificationsStore } from "@/store/notifications.store";
import { useTelemetryStore } from "@/features/telemetry/store/telemetry.store";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Bell,
  Search,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Wifi,
  X,
  ChevronDown,
  ChevronRight,
  Cpu,
  Activity,
  Check,
  Radio,
  Zap,
  CircuitBoard,
  User,
  FileText,
  CornerDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { dropdownVariants } from "@/lib/motion";

// ============================================================================
// Page Info Resolver
// ============================================================================

const PAGE_INFO: { prefix: string; title: string; subtitle: string }[] = [
  {
    prefix: "/dashboard/supervisor",
    title: "Supervisor Fleet Console",
    subtitle: "Multi-site oversight & team coordination",
  },
  {
    prefix: "/dashboard/admin/billing",
    title: "Billing & Subscription",
    subtitle: "Seat management & invoice history",
  },
  {
    prefix: "/dashboard/admin/integrations",
    title: "Integration Hub",
    subtitle: "Third-party service connections",
  },
  {
    prefix: "/dashboard/admin/api-keys",
    title: "API Keys & Webhooks",
    subtitle: "Developer credentials management",
  },
  {
    prefix: "/dashboard/admin/settings",
    title: "Tenant Settings",
    subtitle: "Safety thresholds & platform configuration",
  },
  {
    prefix: "/dashboard/admin",
    title: "Admin Executive Portal",
    subtitle: "Tenant governance & system oversight",
  },
  {
    prefix: "/dashboard/audit/logs",
    title: "Security Audit Logs",
    subtitle: "Immutable tamper-evident activity log",
  },
  {
    prefix: "/dashboard/audit/compliance",
    title: "Compliance Center",
    subtitle: "SOC2 · GDPR · ISO 50001 readiness",
  },
  {
    prefix: "/dashboard/audit",
    title: "Auditor Console",
    subtitle: "Compliance monitoring & export center",
  },
  {
    prefix: "/dashboard/iot/firmware",
    title: "OTA Firmware Manager",
    subtitle: "Staged edge device firmware deployment",
  },
  {
    prefix: "/dashboard/iot/diagnostics",
    title: "Device Diagnostics",
    subtitle: "Serial logs, ping & reboot controls",
  },
  {
    prefix: "/dashboard/iot/gateways",
    title: "Gateway Hub",
    subtitle: "MQTT broker & WebSocket status",
  },
  {
    prefix: "/dashboard/iot/devices",
    title: "Device Inventory",
    subtitle: "ESP32 nodes & inverter registry",
  },
  {
    prefix: "/dashboard/sensors/calibration",
    title: "Sensor Calibration Studio",
    subtitle: "ACS712 zero-point & multiplier adjustment",
  },
  {
    prefix: "/dashboard/sensors/history",
    title: "Telemetry History",
    subtitle: "Historical sensor time-series explorer",
  },
  {
    prefix: "/dashboard/sensors/live",
    title: "Live Telemetry Stream",
    subtitle: "High-frequency real-time sensor readings",
  },
  {
    prefix: "/dashboard/weather/accuracy",
    title: "Forecast Model Accuracy",
    subtitle: "Actual vs predicted · MAE/MAPE analysis",
  },
  {
    prefix: "/dashboard/weather/forecast",
    title: "Solar & Weather Forecast",
    subtitle: "72-hour irradiance & cloud cover prediction",
  },
  {
    prefix: "/dashboard/weather/live",
    title: "Live Weather Station",
    subtitle: "Solar irradiance · temperature · wind",
  },
  {
    prefix: "/dashboard/ai/models",
    title: "AI Model Registry",
    subtitle: "Model versioning, drift & retraining",
  },
  {
    prefix: "/dashboard/ai/recommendations",
    title: "AI Recommendations",
    subtitle: "Active AI action proposals & confidence scores",
  },
  {
    prefix: "/dashboard/ai/overview",
    title: "AI Intelligence Center",
    subtitle: "Inference engines & prediction overview",
  },
  {
    prefix: "/dashboard/agentic-ai/queue",
    title: "Human Approval Queue",
    subtitle: "High-impact autonomous actions awaiting approval",
  },
  {
    prefix: "/dashboard/agentic-ai/timeline",
    title: "Agent Execution Timeline",
    subtitle: "Step-by-step reasoning & decision trace",
  },
  {
    prefix: "/dashboard/agentic-ai/overview",
    title: "Agent Orchestration Dashboard",
    subtitle: "Active autonomous agents & status",
  },
  {
    prefix: "/dashboard/digital-twin/simulation",
    title: "Fault & Load Simulator",
    subtitle: "What-If scenario modelling",
  },
  {
    prefix: "/dashboard/digital-twin/energy-flow",
    title: "Live Sankey Energy Flow",
    subtitle: "Generation → Storage → Consumption mapping",
  },
  {
    prefix: "/dashboard/digital-twin/visualizer",
    title: "Digital Twin Visualizer",
    subtitle: "3D interactive microgrid model",
  },
  {
    prefix: "/dashboard/energy/loads",
    title: "Load Tier Management",
    subtitle: "Circuit relay assignment & load shedding tiers",
  },
  {
    prefix: "/dashboard/energy/grid",
    title: "Grid Interconnection",
    subtitle: "Import/export metering & peak shaving",
  },
  {
    prefix: "/dashboard/energy/solar",
    title: "Solar PV Monitoring",
    subtitle: "String inverter yield & MPPT efficiency",
  },
  {
    prefix: "/dashboard/energy/bess",
    title: "Battery Storage Management",
    subtitle: "SoC · SoH · thermal limits · cell balance",
  },
  {
    prefix: "/dashboard/operations/overrides",
    title: "Manual Override Log",
    subtitle: "Active relay overrides & countdown timers",
  },
  {
    prefix: "/dashboard/operations/checklists",
    title: "SOP Checklists",
    subtitle: "Digital pre-commissioning & maintenance checks",
  },
  {
    prefix: "/dashboard/operations/incidents",
    title: "Incident Triage Portal",
    subtitle: "Hardware faults & emergency shutdown tracking",
  },
  {
    prefix: "/dashboard/operations/work-orders",
    title: "Work Order Center",
    subtitle: "Task dispatch & maintenance scheduling",
  },
  {
    prefix: "/dashboard/analytics/carbon",
    title: "Carbon Footprint Analytics",
    subtitle: "Scope 1 & 2 · ESG carbon credit reduction",
  },
  {
    prefix: "/dashboard/analytics/business",
    title: "Business & Financial Analytics",
    subtitle: "Cost avoidance & peak demand reduction",
  },
  {
    prefix: "/dashboard/reports/generator",
    title: "Report Generator",
    subtitle: "Scheduled PDF/CSV/Excel automated reports",
  },
  {
    prefix: "/dashboard/reports/archive",
    title: "Report Archive",
    subtitle: "Historical compliance & performance reports",
  },
  {
    prefix: "/dashboard/notifications/rules",
    title: "Alert Rules",
    subtitle: "Threshold triggers & escalation channels",
  },
  {
    prefix: "/dashboard/notifications/center",
    title: "Notification Center",
    subtitle: "System alerts & event notifications",
  },
  {
    prefix: "/dashboard/roles",
    title: "Roles & Permissions",
    subtitle: "RBAC matrix configuration",
  },
  {
    prefix: "/dashboard/users",
    title: "User Directory",
    subtitle: "User provisioning & account management",
  },
  {
    prefix: "/profile",
    title: "Profile Settings",
    subtitle: "Personal preferences & security",
  },
  {
    prefix: "/settings",
    title: "System Preferences",
    subtitle: "Theme & notification settings",
  },
  {
    prefix: "/my-tickets",
    title: "Support Tickets",
    subtitle: "Service request & incident tracking",
  },
];

function getPageInfo(pathname: string) {
  const match = PAGE_INFO.find(
    (p) => pathname === p.prefix || pathname.startsWith(p.prefix + "/"),
  );
  return (
    match ?? {
      title: "Operations Center",
      subtitle: "Live microgrid monitoring & control",
    }
  );
}

/**
 * Parses pathname into minimal, clean breadcrumb segments.
 */
function getBreadcrumbs(pathname: string, pageTitle: string) {
  if (pathname === "/dashboard") {
    return [{ label: "Dashboard", href: "/dashboard", isCurrent: true }];
  }

  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href: string; isCurrent: boolean }[] = [
    { label: "Dashboard", href: "/dashboard", isCurrent: false },
  ];

  if (segments.length === 2) {
    crumbs.push({ label: pageTitle, href: pathname, isCurrent: true });
  } else if (segments.length > 2) {
    const rawCategory = segments[1];
    const category = rawCategory
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    crumbs.push({
      label: category,
      href: `/dashboard/${rawCategory}/${segments[2]}`,
      isCurrent: false,
    });
    crumbs.push({ label: pageTitle, href: pathname, isCurrent: true });
  } else {
    crumbs.push({ label: pageTitle, href: pathname, isCurrent: true });
  }

  return crumbs;
}

// ============================================================================
// Click Outside Hook
// ============================================================================

function useClickOutside<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  handler: () => void,
  active: boolean = true,
) {
  useEffect(() => {
    if (!active) return;
    const handleClick = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        handler();
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("touchstart", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("touchstart", handleClick);
    };
  }, [ref, handler, active]);
}

// ============================================================================
// Hardware & Microcontroller Dropdown Modal
// ============================================================================

interface MicrocontrollerDevice {
  id: string;
  name: string;
  role: string;
  mcu: string;
  architecture: string;
  status: "ONLINE" | "RECONNECTING" | "OFFLINE";
  latencyMs: number;
  commServices: string[];
  supportedFunctionalities: string[];
  specs: {
    ipOrBus: string;
    firmware: string;
    location: string;
    mac?: string;
  };
}

const HARDWARE_DEVICES: MicrocontrollerDevice[] = [
  {
    id: "GFX-ESP32-MASTER-01",
    name: "Master Microgrid Controller Node A",
    role: "Primary Decision Core & Safety Gateway",
    mcu: "ESP32-WROOM-32D",
    architecture: "Dual-Core Xtensa LX6 @ 240MHz (FreeRTOS Core 0/1)",
    status: "ONLINE",
    latencyMs: 14.2,
    commServices: [
      "WebSocket (1Hz Telemetry Stream)",
      "MQTTs Client (v3.1.1 Broker:8883)",
      "FastAPI REST Interface",
      "Staged OTA Firmware (TLS 1.3)",
    ],
    supportedFunctionalities: [
      "ACS712 Current & Voltage ADC Acquisition (100Hz)",
      "Deterministic FreeRTOS Core 0 Failsafe Loop (<10ms cutoff)",
      "Relay Driver Interlock & Overload Isolation",
      "MPPT Dispatch & Dynamic Grid Synchronization",
    ],
    specs: {
      ipOrBus: "192.168.1.104",
      mac: "24:6F:28:B1:A2:5C",
      firmware: "v3.0.4-release",
      location: "North Substation — Bay 1",
    },
  },
  {
    id: "GFX-MEGA-SLAVE-01",
    name: "Actuator & Relay Driver Matrix",
    role: "8-Channel Relay Driver & Load Actuation Matrix",
    mcu: "ATmega2560-16AU",
    architecture: "8-Bit AVR RISC @ 16MHz (Optocoupled Driver Stage)",
    status: "ONLINE",
    latencyMs: 4.8,
    commServices: [
      "Hardware UART2 @ 115200 baud",
      "Modbus RTU RS485 Interface",
    ],
    supportedFunctionalities: [
      "8-Channel SPDT High-Current Relay Actuation",
      "Tier 1-3 Priority Load Shedding Execution",
      "Emergency Physical Air-Gap Decoupling",
    ],
    specs: {
      ipOrBus: "UART2 Inter-chip Serial Bus",
      firmware: "v2.8.1-opt",
      location: "North Substation — Control Panel",
    },
  },
  {
    id: "GFX-INVERTER-BAY-01",
    name: "Solar MPPT & Inverter Gateway",
    role: "Solar PV Harvesting & Grid Sync",
    mcu: "Victron SmartSolar MPPT 150/70",
    architecture: "Synchronous Buck-Boost DSP Controller",
    status: "ONLINE",
    latencyMs: 22.1,
    commServices: ["Modbus TCP Gateway (Port 502)", "CAN Bus 2.0B Interface"],
    supportedFunctionalities: [
      "Solar String Inverter Yield Tracking",
      "Dynamic MPPT Peak Power Extraction",
      "Anti-Islanding Protection & Grid Injection",
    ],
    specs: {
      ipOrBus: "192.168.1.108",
      firmware: "v1.4.0",
      location: "Rooftop Array 1",
    },
  },
  {
    id: "GFX-WEATHER-STATION-01",
    name: "Solar Irradiance & Ambient Met Station",
    role: "Meteorological & Solar Irradiance Telemetry",
    mcu: "Davis VantagePro2 / ESP32 Met",
    architecture: "Ultra-low Power Sensor Frontend & RTC",
    status: "ONLINE",
    latencyMs: 18.6,
    commServices: ["MQTT Telemetry Publisher", "HTTP Sensor Sync"],
    supportedFunctionalities: [
      "Pyranometer Solar Irradiance Measurement (W/m²)",
      "Ambient Air & Solar Cell Temp Probing",
      "Cup Anemometer Wind Speed & Heading",
    ],
    specs: {
      ipOrBus: "192.168.1.115",
      firmware: "v2.1.0",
      location: "Meteorological Tower North",
    },
  },
];

function HardwareConnectionDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isWsConnected = useTelemetryStore((s) => s.isWsConnected);
  const pingLatency = useTelemetryStore((s) => s.pingLatencyMs);

  useClickOutside(dropdownRef, () => setIsOpen(false), isOpen);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const activeStatus = isWsConnected ? "ONLINE" : "OFFLINE";
  const latencyDisplay = pingLatency > 0 ? `${pingLatency}ms` : "14ms";

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Interactive Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Hardware Connection Status and Microcontroller Details"
        className={cn(
          "inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer shadow-2xs select-none",
          isWsConnected
            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/15 hover:border-emerald-500/50"
            : "bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/15 hover:border-red-500/50",
          isOpen && "ring-2 ring-emerald-500/30",
        )}
      >
        <span className="relative flex h-2 w-2">
          {isWsConnected ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </>
          ) : (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          )}
        </span>
        <span className="font-bold tracking-wider">{activeStatus}</span>
        <span className="text-[11px] opacity-80 hidden md:inline font-mono">
          ({latencyDisplay})
        </span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 opacity-70 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {/* Dropdown Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 top-[calc(100%+10px)] w-[92vw] sm:w-[480px] md:w-[520px] max-w-[540px] z-50 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--border-primary)]/70 bg-[var(--bg-base)]/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CircuitBoard className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs sm:text-sm font-bold leading-tight">
                      Microcontroller Mesh & Edge Devices
                    </p>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      4/4 Synced
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                    Real-time hardware connectivity, bus services & safety loops
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close hardware dialog"
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Protocol Health Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[var(--bg-secondary)]/30 border-b border-[var(--border-primary)]/50 text-[10px]">
              <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-primary)]/40">
                <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-semibold text-[var(--text-muted)] truncate">
                    WebSocket
                  </span>
                  <span className="text-emerald-400 font-mono font-bold">
                    1Hz Live
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-primary)]/40">
                <Radio className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-semibold text-[var(--text-muted)] truncate">
                    MQTT Broker
                  </span>
                  <span className="text-sky-400 font-mono font-bold">
                    TLS 1.3
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-primary)]/40">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-semibold text-[var(--text-muted)] truncate">
                    UART Bus
                  </span>
                  <span className="text-amber-400 font-mono font-bold">
                    115200 bps
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-primary)]/40">
                <Activity className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <div className="min-w-0">
                  <span className="block font-semibold text-[var(--text-muted)] truncate">
                    Failsafe Loop
                  </span>
                  <span className="text-purple-400 font-mono font-bold">
                    &lt;10ms Core 0
                  </span>
                </div>
              </div>
            </div>

            {/* Devices List */}
            <div className="max-h-[360px] overflow-y-auto p-3 space-y-2.5">
              {HARDWARE_DEVICES.map((device) => {
                const isMaster = device.id.includes("ESP32-MASTER");
                return (
                  <div
                    key={device.id}
                    className="p-3 rounded-xl border border-[var(--border-primary)]/60 bg-[var(--bg-card)]/50 hover:border-emerald-500/40 transition-all space-y-2"
                  >
                    {/* Top Device Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "w-7 h-7 rounded-md flex items-center justify-center shrink-0 border",
                            isMaster
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : "bg-sky-500/10 text-sky-400 border-sky-500/30",
                          )}
                        >
                          <Cpu className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                            {device.name}
                          </p>
                          <p className="text-[10px] font-mono text-[var(--text-muted)]">
                            {device.mcu} • {device.specs.ipOrBus}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {device.status}
                      </span>
                    </div>

                    {/* Communication Services */}
                    <div className="space-y-1">
                      <p className="text-[9px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
                        Active Services & Protocols:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {device.commServices.map((service) => (
                          <span
                            key={service}
                            className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-primary)]/40"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Supported Functionalities */}
                    <div className="space-y-1 pt-0.5">
                      <p className="text-[9px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
                        Supported Functionalities:
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] text-[var(--text-muted)]">
                        {device.supportedFunctionalities.map((func) => (
                          <li
                            key={func}
                            className="flex items-center gap-1.5 truncate"
                          >
                            <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                            <span className="truncate">{func}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Hardware specs footer */}
                    <div className="flex items-center justify-between pt-1 border-t border-[var(--border-primary)]/30 text-[9px] font-mono text-[var(--text-muted)]">
                      <span>FW: {device.specs.firmware}</span>
                      <span>Loc: {device.specs.location}</span>
                      {device.specs.mac && <span>MAC: {device.specs.mac}</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Quick Links */}
            <div className="px-4 py-2.5 bg-[var(--bg-base)]/70 border-t border-[var(--border-primary)]/60 flex items-center justify-between text-xs">
              <Link
                href="/dashboard/iot/devices"
                onClick={() => setIsOpen(false)}
                className="text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 font-semibold"
              >
                <span>Device Inventory</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
              <Link
                href="/dashboard/iot/diagnostics"
                onClick={() => setIsOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
              >
                <span>Serial Diagnostics</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Dynamic Role Indicator
// ============================================================================

interface RoleConfig {
  title: string;
  badgeClass: string;
  icon: React.ComponentType<{ className?: string }>;
  clearance: string;
  permissions: { name: string; granted: boolean }[];
}

const ROLE_PRESETS: Record<string, RoleConfig> = {
  admin: {
    title: "Administrator",
    badgeClass:
      "bg-violet-500/10 text-violet-400 border-violet-500/30 hover:bg-violet-500/15",
    icon: ShieldAlert,
    clearance: "Tier 0 • Superuser (Full Platform Governance)",
    permissions: [
      { name: "Live Telemetry & Raw Stream Ingestion", granted: true },
      { name: "ACS712 Sensor Calibration Studio", granted: true },
      { name: "Relay Circuit Manual Overrides (Unlimited)", granted: true },
      { name: "OTA Edge Firmware Deployment", granted: true },
      { name: "Autonomous Agent Action Approvals", granted: true },
      { name: "RBAC User & Role Provisioning", granted: true },
      { name: "Financial & Billing Governance", granted: true },
      { name: "Immutable Security Audit Logs (Full Export)", granted: true },
    ],
  },
  supervisor: {
    title: "Supervisor",
    badgeClass:
      "bg-sky-500/10 text-sky-400 border-sky-500/30 hover:bg-sky-500/15",
    icon: ShieldCheck,
    clearance: "Tier 1 • Operations Lead (Fleet Oversight)",
    permissions: [
      { name: "Live Telemetry & Raw Stream Ingestion", granted: true },
      { name: "ACS712 Sensor Calibration Studio", granted: true },
      {
        name: "Relay Circuit Manual Overrides (Approve/Reject)",
        granted: true,
      },
      { name: "OTA Edge Firmware Deployment", granted: false },
      { name: "Autonomous Agent Action Approvals", granted: true },
      { name: "RBAC User & Role Provisioning", granted: false },
      { name: "Report Generator & Compliance Export", granted: true },
      { name: "Immutable Security Audit Logs (Read-only)", granted: true },
    ],
  },
  operator: {
    title: "Operator",
    badgeClass:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/15",
    icon: Shield,
    clearance: "Tier 2 • Field Engineer (Live Controls & Monitoring)",
    permissions: [
      { name: "Live Telemetry & Raw Stream Ingestion", granted: true },
      { name: "ACS712 Sensor Calibration Studio", granted: true },
      { name: "Relay Circuit Manual Overrides (30m Max)", granted: true },
      { name: "OTA Edge Firmware Deployment", granted: false },
      { name: "Autonomous Agent Action Approvals", granted: false },
      { name: "Work Order Dispatch & SOP Logging", granted: true },
      { name: "Security Audit Logs", granted: false },
    ],
  },
  auditor: {
    title: "Auditor",
    badgeClass:
      "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/15",
    icon: FileText,
    clearance: "Tier 3 • Compliance Officer (Read-Only Audit)",
    permissions: [
      { name: "Live Telemetry Stream (Read-only)", granted: true },
      { name: "ACS712 Sensor Calibration Studio", granted: false },
      { name: "Relay Circuit Manual Overrides", granted: false },
      { name: "OTA Edge Firmware Deployment", granted: false },
      { name: "ISO 50001 & SOC2 Compliance Center", granted: true },
      { name: "Immutable Security Audit Logs (Full Export)", granted: true },
    ],
  },
  guest: {
    title: "Guest",
    badgeClass:
      "bg-zinc-500/10 text-zinc-400 border-zinc-500/30 hover:bg-zinc-500/15",
    icon: User,
    clearance: "Unauthenticated (Public Read-Only)",
    permissions: [
      { name: "Live Telemetry Stream (Read-only Demo)", granted: true },
      { name: "Sensor Calibration Studio", granted: false },
      { name: "Relay Controls", granted: false },
      { name: "Security Audit Logs", granted: false },
    ],
  },
};

function DynamicRoleIndicator() {
  const { user, role, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  // Derive normalized role key
  const normalizedKey = useMemo(() => {
    if (!isAuthenticated && !user) return "guest";
    const r = role ? String(role).toLowerCase() : "operator";
    return ROLE_PRESETS[r] ? r : "operator";
  }, [isAuthenticated, user, role]);

  const activeConfig = ROLE_PRESETS[normalizedKey];
  const IconComponent = activeConfig.icon;

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={`Current Role: ${activeConfig.title}. Click to view clearance and permissions.`}
        className={cn(
          "hidden md:inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer shadow-2xs select-none",
          activeConfig.badgeClass,
          isOpen && "ring-2 ring-[var(--border-focus)]/40",
        )}
      >
        <IconComponent className="w-3.5 h-3.5" />
        <span>{activeConfig.title}</span>
        <ChevronDown
          className={cn(
            "w-3 h-3 opacity-60 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {/* Role & Permissions Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 top-[calc(100%+10px)] w-80 sm:w-96 z-50 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--border-primary)]/70 bg-[var(--bg-base)]/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center border",
                    activeConfig.badgeClass,
                  )}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold leading-tight">
                      {activeConfig.title}
                    </p>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[var(--bg-surface)] border border-[var(--border-primary)]">
                      Active
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] truncate max-w-[210px]">
                    {user?.email || "operator@gridflowx.io"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close permissions dialog"
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clearance Info */}
            <div className="p-3 bg-[var(--bg-secondary)]/30 border-b border-[var(--border-primary)]/50">
              <p className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                Assigned Clearance Scope:
              </p>
              <p className="text-xs font-semibold text-[var(--text-primary)] mt-0.5">
                {activeConfig.clearance}
              </p>
            </div>

            {/* Permissions Matrix */}
            <div className="p-3 max-h-56 overflow-y-auto space-y-1.5">
              <p className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] mb-1">
                Granted RBAC Capabilities:
              </p>
              {activeConfig.permissions.map((perm) => (
                <div
                  key={perm.name}
                  className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-[var(--bg-card)]/40 border border-[var(--border-primary)]/30"
                >
                  <span className="text-[11px] text-[var(--text-primary)]">
                    {perm.name}
                  </span>
                  {perm.granted ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                      <Check className="w-3 h-3 text-emerald-400" /> Authorized
                    </span>
                  ) : (
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      Restricted
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-[var(--bg-base)]/70 border-t border-[var(--border-primary)]/60 flex items-center justify-between text-xs">
              <Link
                href="/dashboard/roles"
                onClick={() => setIsOpen(false)}
                className="text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 font-semibold"
              >
                <span>View Full RBAC Matrix</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
              >
                <span>My Profile</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Enhanced Integrated Search Bar
// ============================================================================

interface SearchRegistryItem {
  title: string;
  category: "Page" | "Hardware" | "Service" | "Protocol" | "Function";
  description: string;
  href: string;
  keywords: string[];
}

const SEARCH_REGISTRY: SearchRegistryItem[] = [
  // Features & Pages
  {
    title: "Live Telemetry Stream",
    category: "Page",
    description: "High-frequency real-time sensor readings & ESP32 frames",
    href: "/dashboard/sensors/live",
    keywords: [
      "telemetry",
      "sensors",
      "frequency",
      "readings",
      "stream",
      "live",
    ],
  },
  {
    title: "Digital Twin 3D Visualizer",
    category: "Page",
    description:
      "Interactive 3D microgrid substation model & real-time telemetry",
    href: "/dashboard/digital-twin/visualizer",
    keywords: ["twin", "3d", "model", "visualizer", "spatial"],
  },
  {
    title: "Live Sankey Energy Flow",
    category: "Page",
    description: "Generation → Storage → Consumption mapping & energy balance",
    href: "/dashboard/digital-twin/energy-flow",
    keywords: ["sankey", "flow", "solar", "battery", "grid", "consumption"],
  },
  {
    title: "Solar PV Monitoring",
    category: "Page",
    description: "String inverter yield, MPPT efficiency & solar generation",
    href: "/dashboard/energy/solar",
    keywords: ["solar", "pv", "mppt", "inverter", "irradiance", "yield"],
  },
  {
    title: "Battery Storage (BESS)",
    category: "Page",
    description:
      "State-of-Charge (SoC), State-of-Health (SoH) & thermal management",
    href: "/dashboard/energy/bess",
    keywords: ["battery", "bess", "soc", "soh", "thermal", "storage", "cells"],
  },
  {
    title: "Load Tier Management",
    category: "Page",
    description:
      "Circuit relay assignments & automated load shedding tiers 1-3",
    href: "/dashboard/energy/loads",
    keywords: ["loads", "shedding", "relays", "circuits", "tiers", "critical"],
  },
  {
    title: "Grid Interconnection",
    category: "Page",
    description: "Import/export metering, net billing & peak shaving",
    href: "/dashboard/energy/grid",
    keywords: ["grid", "import", "export", "metering", "tariff", "peak"],
  },
  {
    title: "Fault & Load Simulator",
    category: "Page",
    description:
      "What-If microgrid failure and high-load stress scenario modeling",
    href: "/dashboard/digital-twin/simulation",
    keywords: ["simulator", "fault", "what-if", "stress", "testing"],
  },
  {
    title: "AI Action Recommendations",
    category: "Page",
    description:
      "Active autonomous optimization proposals with confidence scores",
    href: "/dashboard/ai/recommendations",
    keywords: [
      "ai",
      "recommendations",
      "optimization",
      "confidence",
      "dispatch",
    ],
  },
  {
    title: "AI Model Registry",
    category: "Page",
    description:
      "Model versions, inference drift & continuous retraining pipelines",
    href: "/dashboard/ai/models",
    keywords: ["models", "onnx", "qwen", "weights", "registry", "drift"],
  },
  {
    title: "Human Approval Queue",
    category: "Page",
    description: "High-impact autonomous AI decisions awaiting operator review",
    href: "/dashboard/agentic-ai/queue",
    keywords: [
      "agentic",
      "approval",
      "queue",
      "operator",
      "review",
      "guardrail",
    ],
  },
  {
    title: "Sensor Calibration Studio",
    category: "Page",
    description: "ACS712 zero-point & resistor divider ratio live tuning",
    href: "/dashboard/sensors/calibration",
    keywords: [
      "calibration",
      "acs712",
      "current",
      "voltage",
      "zero-point",
      "adc",
    ],
  },
  {
    title: "Manual Override Log",
    category: "Page",
    description: "Active circuit relay overrides & safety countdown timers",
    href: "/dashboard/operations/overrides",
    keywords: [
      "overrides",
      "manual",
      "relays",
      "breakers",
      "timer",
      "emergency",
    ],
  },
  {
    title: "Incident Triage Portal",
    category: "Page",
    description: "Hardware faults, thermal alerts & emergency trip tracking",
    href: "/dashboard/operations/incidents",
    keywords: ["incidents", "faults", "triage", "alerts", "emergency", "trip"],
  },
  {
    title: "Security Audit Logs",
    category: "Page",
    description: "Immutable tamper-evident user & system activity audit logs",
    href: "/dashboard/audit/logs",
    keywords: ["audit", "security", "tamper", "immutable", "logs", "soc2"],
  },
  {
    title: "Device Inventory",
    category: "Page",
    description: "ESP32 nodes, ATmega matrix & inverter edge device registry",
    href: "/dashboard/iot/devices",
    keywords: [
      "devices",
      "inventory",
      "esp32",
      "atmega",
      "inverters",
      "hardware",
    ],
  },
  {
    title: "OTA Firmware Deployment",
    category: "Page",
    description:
      "Staged edge device firmware binary delivery & checksum checks",
    href: "/dashboard/iot/firmware",
    keywords: ["firmware", "ota", "update", "binary", "deployment", "flash"],
  },
  {
    title: "Hardware Diagnostics",
    category: "Page",
    description:
      "Edge serial logs, hardware ping latency & device reboot controls",
    href: "/dashboard/iot/diagnostics",
    keywords: ["diagnostics", "ping", "serial", "reboot", "latency"],
  },
  {
    title: "Gateway Hub",
    category: "Page",
    description: "FastAPI WebSocket and MQTT broker cluster connectivity",
    href: "/dashboard/iot/gateways",
    keywords: ["gateways", "mqtt", "websocket", "fastapi", "broker"],
  },

  // Hardware & Microcontrollers
  {
    title: "ESP32 Master Controller (GFX-ESP32-01)",
    category: "Hardware",
    description:
      "Dual-Core Xtensa LX6 edge decision node with <10ms safety loop",
    href: "/dashboard/iot/devices",
    keywords: ["esp32", "master", "controller", "xtensa", "freertos", "core0"],
  },
  {
    title: "ATmega2560 Relay Driver (GFX-MEGA-01)",
    category: "Hardware",
    description:
      "8-Channel optocoupled power relay actuation & circuit breaker board",
    href: "/dashboard/energy/loads",
    keywords: [
      "atmega",
      "mega2560",
      "relays",
      "actuator",
      "matrix",
      "shedding",
    ],
  },
  {
    title: "Victron SmartSolar MPPT Gateway",
    category: "Hardware",
    description: "Solar PV string inverter gateway with Modbus TCP protocol",
    href: "/dashboard/energy/solar",
    keywords: ["victron", "smartsolar", "mppt", "inverter", "modbus"],
  },
  {
    title: "Davis VantagePro2 Weather Station",
    category: "Hardware",
    description: "Pyranometer solar irradiance & ambient temperature collector",
    href: "/dashboard/weather/live",
    keywords: ["davis", "weather", "pyranometer", "irradiance", "anemometer"],
  },

  // Services & Communication
  {
    title: "FastAPI WebSocket Hub",
    category: "Service",
    description: "Sub-second 1Hz bi-directional telemetry broadcast gateway",
    href: "/dashboard/iot/gateways",
    keywords: [
      "fastapi",
      "websocket",
      "hub",
      "streaming",
      "telemetry",
      "service",
    ],
  },
  {
    title: "MQTTs Mosquitto Broker",
    category: "Service",
    description:
      "Secure TLS 1.3 message broker on port 8883 for edge telemetry",
    href: "/dashboard/iot/gateways",
    keywords: ["mqtt", "mosquitto", "broker", "tls", "publisher"],
  },
  {
    title: "Supabase Realtime PostgreSQL",
    category: "Service",
    description: "Postgres changefeed & real-time telemetry frame archive",
    href: "/dashboard/admin/settings",
    keywords: ["supabase", "postgres", "realtime", "database", "sql"],
  },

  // Protocols & Connections
  {
    title: "WebSocket 1Hz Live Stream",
    category: "Protocol",
    description:
      "Low-latency JSON frame streaming directly from edge controllers",
    href: "/dashboard/sensors/live",
    keywords: ["websocket", "connection", "stream", "protocol", "live"],
  },
  {
    title: "UART2 Inter-chip Serial Link",
    category: "Protocol",
    description: "115200 baud bus linking ESP32 Core 1 to ATmega2560 slave",
    href: "/dashboard/iot/diagnostics",
    keywords: ["uart", "serial", "bus", "baud", "115200"],
  },
  {
    title: "Modbus TCP / RTU Protocol Bridge",
    category: "Protocol",
    description:
      "Industrial supervisory protocol bridge for inverters and power meters",
    href: "/dashboard/iot/gateways",
    keywords: ["modbus", "rtu", "tcp", "industrial", "protocol", "rs485"],
  },

  // Functionalities
  {
    title: "ACS712 Current Calibration",
    category: "Function",
    description: "Zero-point V offset and sensitivity V/A scaling calibration",
    href: "/dashboard/sensors/calibration",
    keywords: ["calibrate", "acs712", "offset", "sensitivity", "volts", "amps"],
  },
  {
    title: "Emergency Relay Override",
    category: "Function",
    description: "Force circuit breaker trip or bypass autonomous shedding",
    href: "/dashboard/operations/overrides",
    keywords: ["override", "emergency", "force", "breaker", "trip"],
  },
  {
    title: "Deterministic Safety Cutoff",
    category: "Function",
    description:
      "Sub-10ms hardware thermal and overcurrent trip on FreeRTOS Core 0",
    href: "/dashboard/iot/diagnostics",
    keywords: ["cutoff", "safety", "failsafe", "thermal", "overcurrent"],
  },
];

const SEARCH_CATEGORY_TAGS = [
  "All",
  "Page",
  "Hardware",
  "Service",
  "Protocol",
  "Function",
] as const;

function IntegratedSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<(typeof SEARCH_CATEGORY_TAGS)[number]>("All");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  // Global focus shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter items matching query and category
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEARCH_REGISTRY.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      const titleMatch = item.title.toLowerCase().includes(q);
      const descMatch = item.description.toLowerCase().includes(q);
      const keywordMatch = item.keywords.some((k) =>
        k.toLowerCase().includes(q),
      );
      return titleMatch || descMatch || keywordMatch;
    });
  }, [query, activeCategory]);

  // Reset selected index when query shifts
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  // Keyboard navigation inside dropdown
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev + 1) % Math.max(1, filteredResults.length),
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) =>
          (prev - 1 + filteredResults.length) %
          Math.max(1, filteredResults.length),
      );
    } else if (e.key === "Enter" && filteredResults[selectedIndex]) {
      e.preventDefault();
      const target = filteredResults[selectedIndex];
      setIsOpen(false);
      router.push(target.href);
    }
  };

  // Keep selected item in view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
      activeEl?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleSelect = (item: SearchRegistryItem) => {
    setIsOpen(false);
    setQuery("");
    router.push(item.href);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Modern Integrated Input Box */}
      <div
        className={cn(
          "group flex items-center gap-2.5 h-10 px-4 rounded-full border transition-all duration-200 bg-[var(--bg-card)]/70 hover:bg-[var(--bg-card)] text-xs sm:text-[13px] shadow-2xs",
          isOpen
            ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20 bg-[var(--bg-card)]"
            : "border-[var(--border-primary)]/70 hover:border-[var(--border-primary)]",
        )}
      >
        <Search className="w-4 h-4 text-[var(--text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search features, services, hardware, connections..."
          className="w-full bg-transparent border-none outline-none text-xs sm:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          aria-label="Integrated search bar"
        />

        {query ? (
          <button
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
            aria-label="Clear search input"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden lg:inline-flex items-center gap-0.5 px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-primary)]/70 rounded-md select-none shadow-2xs shrink-0">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Instant Dropdown Search Results */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]"
          >
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 px-3 py-2 bg-[var(--bg-secondary)]/30 border-b border-[var(--border-primary)]/50 overflow-x-auto scrollbar-none select-none">
              {SEARCH_CATEGORY_TAGS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-2.5 py-0.5 rounded-md text-[10px] font-semibold transition-all cursor-pointer whitespace-nowrap",
                    activeCategory === cat
                      ? "bg-[var(--color-primary)] text-white shadow-2xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div className="max-h-72 overflow-y-auto p-1.5">
              {filteredResults.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                  <p className="font-semibold">No matching resources found.</p>
                  <p className="text-[10px] opacity-75 mt-0.5">
                    Try searching for "telemetry", "ESP32", "relays", "solar",
                    or "modbus"
                  </p>
                </div>
              ) : (
                <ul ref={listRef} role="listbox" className="space-y-0.5">
                  {filteredResults.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    const categoryColors = {
                      Page: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                      Hardware:
                        "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                      Service:
                        "bg-purple-500/10 text-purple-400 border-purple-500/20",
                      Protocol:
                        "bg-amber-500/10 text-amber-400 border-amber-500/20",
                      Function:
                        "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
                    };

                    return (
                      <li
                        key={item.title + item.href}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <button
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={cn(
                            "w-full flex items-center justify-between gap-3 p-2 rounded-xl text-left transition-all cursor-pointer",
                            isSelected
                              ? "bg-[var(--bg-hover)] text-[var(--text-primary)]"
                              : "hover:bg-[var(--bg-hover)]/60 text-[var(--text-muted)]",
                          )}
                        >
                          <div className="min-w-0 flex items-center gap-2.5">
                            <span
                              className={cn(
                                "px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border shrink-0",
                                categoryColors[item.category],
                              )}
                            >
                              {item.category}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  "text-xs font-semibold leading-tight truncate",
                                  isSelected
                                    ? "text-[var(--color-primary)]"
                                    : "text-[var(--text-primary)]",
                                )}
                              >
                                {item.title}
                              </p>
                              <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                                {item.description}
                              </p>
                            </div>
                          </div>
                          <span
                            className={cn(
                              "text-[10px] font-mono flex items-center gap-1 shrink-0 transition-opacity",
                              isSelected
                                ? "opacity-100 text-[var(--text-muted)]"
                                : "opacity-0",
                            )}
                          >
                            <span>Open</span>
                            <CornerDownLeft className="w-2.5 h-2.5" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer with Shortcuts */}
            <div className="px-3 py-2 bg-[var(--bg-secondary)]/40 border-t border-[var(--border-primary)]/50 flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)] select-none">
              <span>{filteredResults.length} resources indexed</span>
              <div className="flex items-center gap-2">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
                <span>ESC close</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Circular Notification Button & Slide-over Drawer
// ============================================================================

const SEVERITY_STYLES = {
  critical: "border-l-red-500 bg-red-500/5",
  warning: "border-l-amber-500 bg-amber-500/5",
  info: "border-l-blue-500 bg-blue-500/5",
  success: "border-l-emerald-500 bg-emerald-500/5",
};

function CircularNotificationButton() {
  const [showDrawer, setShowDrawer] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { notifications, markRead, markAllRead, clearAll } =
    useNotificationsStore();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useClickOutside(containerRef, () => setShowDrawer(false), showDrawer);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDrawer(false);
    };
    if (showDrawer) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDrawer]);

  return (
    <div className="relative" ref={containerRef}>
      {/* Redesigned Circular Notification Control */}
      <button
        onClick={() => setShowDrawer((prev) => !prev)}
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ""}`}
        aria-expanded={showDrawer}
        aria-haspopup="dialog"
        className={cn(
          "relative flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-primary)]/60 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--color-primary)]/50 transition-all duration-200 hover:scale-105 active:scale-95 shadow-2xs hover:shadow-md cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
          showDrawer &&
            "ring-2 ring-emerald-500/30 border-[var(--color-primary)]",
        )}
      >
        <Bell className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />

        {/* Floating Unread Count Badge */}
        {unreadCount > 0 && (
          <>
            <span className="absolute -top-0.5 -right-0.5 w-[18px] h-[18px] rounded-full bg-rose-500/40 animate-ping pointer-events-none" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center px-1 shadow-xs ring-2 ring-[var(--bg-surface)]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          </>
        )}
      </button>

      {/* Notification Drawer Popover */}
      <AnimatePresence>
        {showDrawer && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 top-[calc(100%+10px)] w-80 sm:w-96 z-50 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-2xl shadow-2xl overflow-hidden text-[var(--text-primary)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-primary)]/50 bg-[var(--bg-base)]/50">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">Notifications</p>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllRead}
                  className="text-[10px] text-[var(--text-muted)] hover:text-[var(--color-primary)] transition-colors uppercase tracking-wide cursor-pointer font-semibold"
                >
                  Mark all read
                </button>
                <button
                  onClick={clearAll}
                  className="text-[10px] text-[var(--text-muted)] hover:text-red-400 transition-colors uppercase tracking-wide cursor-pointer font-semibold"
                >
                  Clear
                </button>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="ml-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1 rounded-md hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                  No active notifications
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={cn(
                      "px-4 py-3 border-l-2 cursor-pointer transition-all hover:bg-[var(--bg-hover)]/40",
                      SEVERITY_STYLES[n.severity],
                      n.isRead ? "opacity-50" : "opacity-100",
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs font-semibold",
                        n.isRead
                          ? "text-[var(--text-muted)]"
                          : "text-[var(--text-primary)]",
                      )}
                    >
                      {n.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1 font-mono">
                      {n.timestamp}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2 border-t border-[var(--border-primary)]/40 bg-[var(--bg-base)]/40">
              <Link
                href="/dashboard/notifications/center"
                onClick={() => setShowDrawer(false)}
                className="text-xs text-[var(--color-primary)] hover:underline flex items-center justify-between font-semibold"
              >
                <span>Notification Center</span>
                <span>→</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// SiteHeader Main Export
// ============================================================================

export function SiteHeader() {
  const pathname = usePathname();
  const { title } = getPageInfo(pathname);
  const breadcrumbs = useMemo(
    () => getBreadcrumbs(pathname, title),
    [pathname, title],
  );

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-primary)]/80 bg-[var(--bg-surface)] px-4 sm:px-6 lg:px-8 relative z-30 transition-[width,height] duration-300">
      {/* 1. Left: Sidebar Trigger & Minimal Page Breadcrumbs */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-shrink-0">
        <SidebarTrigger className="-ml-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)]" />
        <Separator
          orientation="vertical"
          className="data-[orientation=vertical]:h-5 bg-[var(--border-primary)]/60"
        />

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] text-[var(--text-muted)]">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.href + idx}>
                {idx > 0 && (
                  <BreadcrumbSeparator className="text-[var(--text-muted)]/50 [&>svg]:size-3.5">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </BreadcrumbSeparator>
                )}
                <BreadcrumbItem className="min-w-0">
                  {crumb.isCurrent ? (
                    <BreadcrumbPage className="font-semibold text-[var(--text-primary)] truncate max-w-[140px] sm:max-w-[220px] md:max-w-none text-xs sm:text-[13px]">
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link
                        href={crumb.href}
                        className="hover:text-[var(--text-primary)] transition-colors truncate max-w-[100px] sm:max-w-none text-xs sm:text-[13px] font-medium"
                      >
                        {crumb.label}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* 2. Center: Enhanced Integrated Search Bar (Desktop / Tablet) */}
      <div className="flex-1 max-w-sm md:max-w-md lg:max-w-xl mx-4 lg:mx-8 hidden sm:block">
        <IntegratedSearchBar />
      </div>

      {/* 3. Right: Hardware Connection Dropdown + Dynamic Role + Circular Notification */}
      <div className="flex items-center gap-2 sm:gap-3 lg:gap-3.5 flex-shrink-0 ml-auto sm:ml-0">
        {/* Hardware Connection Dropdown (replaces connection status badge) */}
        <HardwareConnectionDropdown />

        {/* Dynamic Role Indicator (dynamically displays role & clearance permissions) */}
        <DynamicRoleIndicator />

        {/* Circular Notification Button (replaces squarish/standard button) */}
        <CircularNotificationButton />
      </div>
    </header>
  );
}
