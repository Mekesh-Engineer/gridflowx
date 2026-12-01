# ⚡ Features & Functionality

## Prioritized Load Shedding, Self-Healing, Agentic AI Capabilities, and Operator Overrides

**Document ID:** `DOC-02`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · Feature Specification · Engineering Reference  
**Maintained By:** Platform Engineering, Embedded Systems & AI Architecture Team  

---

## 📋 Purpose

This document provides an exhaustive specification of GridFlowX platform features, including core web application functionality, edge hardware control logic, agentic AI capabilities, and operational scenario walkthroughs. It serves as the primary feature reference for development teams, QA engineers, and operations managers.

## 🎯 Scope

- Tri-source power routing logic and decision criteria
- 3-tier priority load management rules with shedding/recovery conditions
- Self-healing and fault recovery procedures
- AI-driven forecasting, anomaly detection, and autonomous multi-agent decision-making (LangGraph, Gemma 4 31B Cloud & GPT-OSS 120B Cloud)
- Operator override interfaces and emergency shutdown sequences
- Conversational monitoring, human-in-the-loop task planning, and alert notification workflows
- Interactive 3D Digital Twin visualization and live SCADA console
- Comprehensive feature implementation inventory

**Out of Scope:** Low-level neural network weight matrices (see [`19_Agentic_AI_Model.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/19_Agentic_AI_Model.md)), UI/UX styling design tokens (see [`10_UI_UX_Guidelines.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/10_UI_UX_Guidelines.md), [`11_Styling_and_Design_Tokens.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/11_Styling_and_Design_Tokens.md)), and relational table schemas (see [`17_Database_Schema.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md)).

## 🔗 Dependencies

- ESP32 edge controller with FreeRTOS firmware for hardware relay control and 100Hz safety loop
- Agentic AI subsystem (LangGraph 0.2.28, Ollama Cloud Dual-Model runtime: Gemma 4 31B Cloud & GPT-OSS 120B Cloud, local Qwen 2.5 fallback, Rainflow-Arrhenius SoH model)
- FastAPI enterprise backend server on port 8000 for REST API routing, WebSocket distribution (`/ws/telemetry`, `/ws/client`), and AI Agent coordination
- Next.js 15 frontend with Zustand 5 state management, TanStack Query v5, Radix UI primitives, Sonner toasts, and Three.js 3D scenes
- Supabase Cloud platform (PostgreSQL 15+, Supabase Auth with custom claims & email verification, Realtime PostgreSQL WAL publication, Storage buckets, and RLS)

## 📌 Assumptions

- Sensor readings are available at 100Hz from the edge controller and streamed at 1Hz over WebSockets.
- The AI inference pipeline completes within 50ms for local models and within 2500ms for cloud multi-step reasoning.
- WebSocket messages arrive within 100ms under standard network conditions.
- All operator actions are authenticated via Supabase Auth JWTs and logged immutably in `public.audit_logs` and `public.relay_audit`.

## ⚠️ Constraints

- Load shedding decisions must execute within 10ms at the edge level via FreeRTOS Core 0.
- 4 load tiers supported in the current physical relay matrix configuration (Tier 1: Critical, Tier 2: Important, Tier 3: Flexible, Tier 4: Auxiliary).
- Emergency shutdown requires physical or Admin-authorized recovery via `/api/v1/relays/recovery`.

---

## ✨ System Feature Inventory

| Feature | Status | Description |
| :--- | :--- | :--- |
| 🌐 **Public Landing & Exploration** | ✅ Implemented | Multi-section marketing site (Hero, Features, How It Works, Pricing, About, Contact, Developers, Privacy, Terms) |
| 🔐 **Supabase Authentication** | ✅ Implemented | Email/password login, multi-step registration, email verification gating (`/verify-email`), password reset, and session refresh |
| 🛡️ **Role-Based Access Control** | ✅ Implemented | 5 roles (`admin`, `supervisor`, `operator`, `auditor`, `user`) enforced via Supabase JWT claims, PostgreSQL RLS, and Next.js middleware |
| 📊 **Operator Dashboard** | ✅ Implemented | Real-time KPI summary, live power flow visualizer, battery gauge, and active incident feed |
| 📡 **WebSocket Telemetry Stream** | ✅ Implemented | Dedicated 1Hz streams on `/ws/telemetry` (devices) and `/ws/client` (dashboards) with exponential backoff reconnection |
| 🔌 **Relay Override & Latching** | ✅ Implemented | Secure REST endpoints (`/api/v1/relays/override`, `/api/v1/relays/recovery`) with audit trail logging and 30-min default timers |
| 🔋 **Rainflow Battery Health (SoH)** | ✅ Implemented | Real-time cycle counting, Arrhenius temperature penalties, SoC stress factors, and internal resistance analytics |
| ☀️ **Solar & Load Forecasting** | ✅ Implemented | Multi-step predictive forecasting (1–48 hours) with confidence intervals and weather integration |
| ⚡ **Pareto Energy Optimization** | ✅ Implemented | Multi-objective reinforcement learning core balancing grid tariffs, battery degradation, and load comfort |
| 💬 **Agentic AI Copilot Chat** | ✅ Implemented | Real-time natural language assistant grounded in 1Hz telemetry, RAG domain knowledge, and sanctioned tool execution |
| 🤖 **Autonomous Multi-Agent Swarm** | ✅ Implemented | LangGraph orchestration combining Solar, Load, Battery, Fault, Energy, Automation, and Orchestrator agents |
| 📋 **HITL Task Queue & Memory** | ✅ Implemented | Structured goal decomposition with supervisor approval gatekeeper, episodic memory, and working memory buffers |
| 🧊 **3D Digital Twin Visualizer** | ✅ Implemented | React Three Fiber (`@react-three/fiber`, `@react-three/drei`) interactive 3D microgrid model with dynamic power animation |
| 🚨 **System Alarms & Diagnostics** | ✅ Implemented | Real-time anomaly detection, threshold rule engine, severity categorisation, and operator acknowledgment workflows |
| 📜 **Audit & Compliance Trail** | ✅ Implemented | Tamper-evident operational logs recorded in PostgreSQL `public.audit_logs` and `public.relay_audit` |
| 🔧 **FreeRTOS Dual-Core Firmware** | ✅ Implemented | 100Hz Core 0 deterministic hardware safety loop + 1Hz Core 1 WebSocket telemetry and command parser |

---

## 🔋 1. Tri-Source Power Routing Logic

GridFlowX autonomously routes energy from three inputs to power a common DC distribution bus:

```mermaid
flowchart LR
    subgraph SOURCES ["⚡ Energy Sources"]
        SOLAR["☀️ Solar PV\n18-24V DC"]
        BATTERY["🔋 Li-ion/LiFePO4 Battery\n11.1-13.8V"]
        GRID["🔌 AC Grid\n230V AC"]
    end

    subgraph CONVERTERS ["🔧 Power Conversion"]
        MPPT["📈 MPPT Buck\n94-97% η"]
        DCDC["↔️ Bidirectional DC-DC\n92-95% η"]
        RECT["⚡ Grid Rectifier\n230V→12V"]
    end

    subgraph BUS ["🔀 Distribution"]
        DCBUS["⚡ 12V DC Main Bus"]
    end

    SOLAR --> MPPT --> DCBUS
    BATTERY <--> DCDC <--> DCBUS
    GRID --> RECT --> DCBUS
```

### Source Priority & Selection Logic

| Priority | Source | Activation Condition | Deactivation Condition |
| :--- | :--- | :--- | :--- |
| **1 (Highest)** | **Solar PV** | Irradiance > 200 W/m², MPPT tracking active ($V_{\text{solar}} \ge 14.0\text{V}$) | Irradiance < 100 W/m² (sunset/heavy cloud) |
| **2** | **Battery Discharge** | SoC > 20%, load demand exceeds solar, off-peak or tariff arbitrage window | SoC < 20% OR solar generation sufficient OR battery temperature > 48°C |
| **3 (Lowest)** | **Grid Fallback** | Solar + battery insufficient for active loads, or emergency battery recovery | Solar/battery recovers above operational threshold |

### Detailed Source Descriptions

1. **Solar PV Input:** Tracks the maximum power point (MPPT) on the PV panels. It is the primary energy source when solar generation exceeds active load demand. The MPPT buck converter dynamically adjusts PWM duty cycle (30%–95%) to maintain optimal power extraction.
2. **Li-ion/LiFePO₄ Battery Storage:** Serves as the primary buffer. It charges during periods of excess solar generation and discharges to support loads during peak tariff hours or grid outages. The bidirectional DC-DC converter manages both charge and discharge modes with temperature-aware current limiting.
3. **Municipal Grid Fallback:** Connects via an isolated AC-DC rectifier stage. It provides fallback power during generation deficits when the battery is depleted or when grid tariff rates are off-peak (cost optimization by the RL agent).

---

## 🔀 2. 3-Tier Priority Load Management

Loads are divided into prioritised tiers. Each tier has specific shedding and recovery rules to optimize energy usage and maintain system safety.

```mermaid
flowchart TD
    DCBUS["⚡ 12V DC Main Bus"]
    
    subgraph TIER1 ["🔴 TIER 1 — Critical (Always On)"]
        T1_LED["💡 Emergency Lighting (5W)"]
        T1_MCU["🧠 MCU & Telemetry (3W)"]
        T1_SAFE["🔐 Safety Relays & Sensors (2W)"]
    end

    subgraph TIER2 ["🟡 TIER 2 — Important (SoC > 40%)"]
        T2_CHARGE["⚙️ Auxiliary Charger (10W)"]
        T2_ROUTER["📶 Wi-Fi Router / Comms (5W)"]
        T2_CAM["📷 Security Monitoring (3W)"]
    end

    subgraph TIER3 ["🟢 TIER 3 — Flexible (SoC > 60%)"]
        T3_MACHINE["🔧 Workshop Machine (15-30W)"]
        T3_FAN["💨 Ventilation Fan (10W)"]
        T3_PUMP["💧 Water Pump (20W)"]
    end

    DCBUS -->|"Relay 1 (Ch 4)\nAlways Active"| TIER1
    DCBUS -->|"Relay 2 (Ch 5)\nSoC > 40%"| TIER2
    DCBUS -->|"Relay 3 (Ch 6)\nSoC > 60%"| TIER3

    style TIER1 fill:#ffcdd2,stroke:#c62828,stroke-width:3px
    style TIER2 fill:#fff9c4,stroke:#f57f17,stroke-width:2px
    style TIER3 fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px
```

### 2.1 Tier 1: Critical Loads (Always Active)

| Load | Power | Duration | Purpose | Failure Impact |
| :--- | :--- | :--- | :--- | :--- |
| **LED Lighting (Emergency)** | 5W | 24/7 | Provides illumination for safety; allows human operation | Complete darkness; safety hazard |
| **Monitoring Sensors & MCU** | 3W | 24/7 | Telemetry acquisition; edge decision logic | Loss of all control; blind operation |
| **Watchdog & Alarm Logic** | 2W | 24/7 | Fault detection; audible/visual alerts | Undetected failures; cascading outages |
| **Total Tier 1** | **10W** | | | **CRITICAL** |

**Shedding Rule:**
- Tier 1 is **NEVER shed** under any circumstance.
- If SoC < 10%, system enters deep-conservation mode but maintains minimum power for Tier 1.
- During total blackout, Tier 1 remains powered via backup capacitor / emergency reserve.

### 2.2 Tier 2: Important Loads (Shed Trigger: SoC < 40%)

| Load | Power | Duty Cycle | Purpose | Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Auxiliary Charger** | 10W | 30-60 min/day | Essential field instruments and portable diagnostics | Non-critical; charging can be deferred 4-12 hours |
| **WiFi Router / Comms** | 5W | 24/7 (if powered) | Remote monitoring; cloud sync | Local FreeRTOS operation continues without Wi-Fi |
| **Security Camera** | 3W | 24/7 (if powered) | Facility surveillance | Secondary priority; buffer can maintain local logs |
| **Total Tier 2** | **18W** | | | **IMPORTANT** |

**Shedding Rule:** Shed when battery SoC falls below 40% (or voltage < 11.8V for > 10 seconds). Recover when SoC rises above 50%.

### 2.3 Tier 3: Flexible Loads (Shed Trigger: SoC < 60% or Peak Tariff)

| Load | Power | Duty Cycle | Purpose | Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Ventilation / Cooling Fan** | 10W | Intermittent | Enclosure temperature regulation | Thermal mass maintains acceptable temp for 30–60 min |
| **Water Pump** | 20W | Scheduled (1-2 hrs) | Irrigation / reservoir refill | Pumping can be shifted to peak solar generation hours |
| **Workshop Tooling** | 15–30W | Manual trigger | Prototyping / auxiliary loads | Non-essential utility load |
| **Total Tier 3** | **45–60W** | | | **FLEXIBLE** |

**Shedding Rule:** Shed when battery SoC falls below 60% or during on-peak utility tariff hours ($C_{\text{grid}} > \$0.35/\text{kWh}$). Recover when SoC > 70% with positive solar derivative ($\frac{dP_{\text{solar}}}{dt} > 0$).

---

## 🛡️ 3. Self-Healing & Fault Recovery

GridFlowX features a multi-tiered autonomous self-healing architecture:

```mermaid
flowchart TD
    FAULT["Fault Detected\n(Overcurrent / Thermal / Under-voltage)"] --> DETECT{"Detection Layer"}
    
    DETECT -->|Sub-10ms Hardware| HW_TRIP["Core 0 Hardware Trip\nOpen Relay Channel instantly"]
    DETECT -->|ML Anomaly Head| AI_ISOLATE["AI Anomaly Diagnostic\nIsolate faulty branch & adjust dispatch"]
    
    HW_TRIP --> LATCH["Hardware Latch State\nPrevent oscillating reconnects"]
    AI_ISOLATE --> LATCH
    
    LATCH --> COOLDOWN["Cooldown & Dwell Verification\n(Min 3.0s dwell time)"]
    COOLDOWN --> RECHECK{"Safe Operating Envelope Restored?"}
    
    RECHECK -->|Yes & Minor Transient| AUTO_RESET["Auto-Heal & Reconnect\nLog warning in audit_logs"]
    RECHECK -->|No or Critical Trip| LOCKOUT["Safety Lockout\nRequire Supervisor / Admin Reset"]
    
    AUTO_RESET --> RESTORE["Resume Optimal Dispatch"]
    LOCKOUT --> ADMIN_ACT["POST /api/v1/relays/recovery\n(Admin Confirmation)"]
    ADMIN_ACT --> RESTORE
```

---

## 🤖 4. Agentic AI Copilot & Automation Engine

The platform integrates two operational agent surfaces:

1. **AI Copilot Chat Assistant:** Natural-language conversational interface grounded in 1Hz telemetry, battery Rainflow parameters, and RAG knowledge store. Supports intent routing (`STATUS_QUERY`, `DIAGNOSTIC_ANALYSIS`, `FORECAST_REQUEST`, `RELAY_OVERRIDE`, `GOAL_PLANNING`).
2. **Visual & Declarative Automation Engine:** Event-driven rule and schedule automation. Supports multi-condition triggers, battery threshold actions, time-of-use tariff reactions, and webhook dispatch with exponential retry policies.

---

## 🕹️ 5. Operator Overrides & Emergency Stop

- **Manual Relay Override:** Authorized operators can temporarily force any of the 8 relay channels to `OPEN` or `CLOSED` for a designated period (default: 30 minutes, configurable up to 120 minutes) via `/api/v1/relays/override`.
- **Emergency Stop (E-STOP):** Instantly de-energizes all non-critical relays via a hardware interrupt or authenticated API command (`/api/v1/relays/failsafe/trip`), placing the microgrid in a failsafe islanded configuration.
- **Admin Emergency Recovery:** System restoration following a safety lockout requires an authenticated Admin POST to `/api/v1/relays/recovery` with operational justification.
