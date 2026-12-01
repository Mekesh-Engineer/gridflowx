# ⚡ GridFlowX — Project Overview

## Smart AI-Driven Microgrid Management and Automation System

**Document ID:** `DOC-01`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Product Requirements Document (PRD) · Executive Overview · Research & Patent Roadmap  
**Maintained By:** Platform Architecture, AI Systems & Embedded Engineering Research Team  

---

## 📋 Purpose

This document serves as the **primary Product Requirements Document (PRD)**, research charter, and executive technical overview for the **GridFlowX** cyber-physical microgrid platform. It formalizes the problem domain, engineering objectives, Rainflow-Arrhenius electro-thermal battery health modeling, Pareto multi-objective reinforcement learning formulation, Dual Cloud Model Agentic AI runtime (Gemma 4 31B Cloud & GPT-OSS 120B Cloud), Supabase PostgreSQL 15+ authoritative data architecture, Hardware-in-the-Loop (HIL) experimental benchmarking protocols, and academic/patent deliverables for a premier B.E. Electrical & Electronics Engineering (EEE) capstone and industrial microgrid project.

## 🎯 Scope

This document covers:

- Vision, mission, and strategic engineering objectives
- Mathematical problem–solution mapping for distributed energy resource (DER) management
- Real-time Rainflow cycle-counting and Arrhenius electro-thermal state-of-health ($\Delta\text{SoH}$) degradation tracking
- Pareto multi-objective reinforcement learning dispatch minimizing grid cost ($f_1$), battery decay ($f_2$), and load shedding discomfort ($f_3$) bounded by safety penalties ($\Psi$)
- Dual Cloud Model Agentic AI runtime (`gemma4:31b-cloud` for micro-level control/tool calling, `gpt-oss:120b-cloud` for macro reasoning/Pareto optimization, and local Ollama `qwen2.5:3b` fallback)
- Unified FastAPI enterprise backend on port 8000 bridging edge telemetry, relay actuation, and multi-agent workflows
- Authoritative Supabase Cloud Data Platform (PostgreSQL 15+, Supabase Auth with custom claims & email verification, RLS, Storage, and Realtime publications)
- Next.js 15 App Router glassmorphic dashboard with Zustand 5, TanStack Query v5, Radix UI, Sonner toasts, and 3D Digital Twin visualizations
- Hardware-in-the-Loop (HIL) benchtop experimental methodology and 3-way comparative scenarios
- IEEE conference publication (IEEE PEDES / INDICON) and Indian Patent Office (IPO Chennai) utility patent roadmap
- Target user personas, stakeholder benefit analysis, and UN SDG alignment
- Cyber-physical edge-cloud hybrid architecture narrative

**Out of Scope:** Low-level transistor PCB schematics, proprietary vendor silicon mask files, and commercial power utility billing gateway private tokens. These are detailed in their respective references: [`06_System_Architecture.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md), [`19_Agentic_AI_Model.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/19_Agentic_AI_Model.md), [`30_Performance_Benchmarking.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/30_Performance_Benchmarking.md), [`32_Future_Roadmap.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/32_Future_Roadmap.md), [`17_Database_Schema.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md), [`09_Hardware_Specification_and_Pinouts.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/09_Hardware_Specification_and_Pinouts.md), and [`08_Hardware_System_Documentation.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/08_Hardware_System_Documentation.md).

## 🔗 Dependencies

| Dependency | Version | Purpose | Fallback |
| :--- | :--- | :--- | :--- |
| **ESP32-WROOM-32E / 32D** | Rev. 3+ (Dual Core Xtensa 240MHz) | Edge microgrid router & FreeRTOS safety core | Local hardware watchdog & manual relay bypass |
| **Supabase Cloud / PostgreSQL** | 15+ (`supabase-js` v2.117+, `@supabase/ssr` v0.12+) | Authoritative relational store, Auth, Storage, Realtime | Local PostgreSQL 15 / SQLite cached replica |
| **FastAPI** | >=0.115.0 | Unified ASGI backend server & WebSocket hub (Port 8000) | Local backup routing daemon / Mock simulator |
| **Python** | 3.11+ | Multi-agent runtime, LangGraph, statsmodels, scikit-learn | Edge deterministic FreeRTOS state machine |
| **Ollama Cloud** | v1 API (`gemma4:31b-cloud`, `gpt-oss:120b-cloud`) | Primary Cloud Agentic LLM reasoning & tool execution | Local Ollama (`qwen2.5:3b`) / Rule-based dispatch |
| **Next.js & React** | Next.js 15.1.11, React 19.0.0 | Glassmorphic operator console, App Router, 3D Digital Twin | Static fallback export / PWA cache |
| **OpenWeatherMap API** | v2.5 | Solar irradiance & ambient temperature proxy | Historical 30-day moving average fallback |

## 📌 Assumptions

- Dual-core ESP32-WROOM-32E provides dedicated Core 0 execution for deterministic FreeRTOS safety tasks (<10ms).
- Solar irradiance data is supplemented by OpenWeatherMap API for cloud-cover proxying and irradiance forecasting.
- Supabase PostgreSQL serves as the authoritative system of record for real-time telemetry, configuration setpoints, RLS-protected user profiles, support tickets, and tamper-evident audit logs.
- Operator actions require authentication via Supabase Auth with role-based access control (RBAC) claims (`admin`, `supervisor`, `operator`, `auditor`, `user`).
- Browser clients support TLS 1.3 and full-duplex WebSocket connections (`/ws/client`).
- The 12V DC bus architecture serves as the benchtop prototype scale; industrial 48V/400V scaling is detailed in [`09_Hardware_Specification_and_Pinouts.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/09_Hardware_Specification_and_Pinouts.md) and [`08_Hardware_System_Documentation.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/08_Hardware_System_Documentation.md).

## ⚠️ Constraints

- AI inference pipeline execution budget is capped at $< 50\text{ ms}$ round-trip latency for local models and $< 2500\text{ ms}$ for cloud LLM multi-step reasoning.
- ESP32 firmware binary size must remain $< 4\text{ MB}$ to permit over-the-air (OTA) dual-partition updates.
- FreeRTOS Core 0 hardware safety loop requires deterministic $< 10\text{ ms}$ software trip latency and $< 15\text{ ms}$ mechanical relay break.
- WebSocket telemetry streaming is throttled to 1Hz at the frontend to prevent browser DOM thrashing while logging high-frequency ADC telemetry at 100Hz on the edge buffer.

---

## 🌟 Executive Summary & Recruiter Highlights

> **GridFlowX** is a production-grade, cyber-physical, AI-driven microgrid energy routing and optimization platform. It bridges high-speed embedded firmware (ESP32 FreeRTOS) with cloud-native predictive intelligence (FastAPI, PyTorch, LangGraph, Ollama Cloud, and Supabase) to autonomously orchestrate distributed solar generation, battery storage, and grid power. By combining real-time Rainflow-Arrhenius electro-thermal degradation modeling with Pareto multi-objective reinforcement learning, GridFlowX achieves provable reductions in energy costs ($\ge 15\%$) and battery degradation ($\ge 20\%$) verified on a physical Hardware-in-the-Loop (HIL) benchtop testbed.

### 🚀 Key Engineering Highlights

| Highlight | Technical Detail |
| :--- | :--- |
| **Rainflow Electro-Thermal SoH Model** | Ingestion of real-time Rainflow cycle-counting with Arrhenius electro-thermal degradation modeling ($S_{\text{DoD}}, S_T, S_{\text{SoC}}$) to quantify battery capacity fade ($\Delta \text{SoH}$) and stress factors dynamically (see [`19_Agentic_AI_Model.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/19_Agentic_AI_Model.md)). |
| **Pareto Multi-Objective Optimization** | Reinforcement Learning decision core evaluating a vector of three competing cost functions: Grid Cost $f_1$, Battery Degradation $f_2$, and Load Discomfort $f_3$, bounded by hard safety penalties ($\Psi$) for constraint satisfaction. |
| **Dual Cloud Agentic AI Models** | Orchestrates Google's `gemma4:31b-cloud` for micro-control / fast tool calling and `gpt-oss:120b-cloud` for macro-reasoning and Pareto optimization, backed by local Ollama `qwen2.5:3b` fallback. |
| **HIL Benchtop Benchmarking** | Experimental Hardware-in-the-Loop (HIL) validation comparing GridFlowX against a conventional Rule-Based EMS across an accelerated 24-hour irradiance and load test profile (see [`30_Performance_Benchmarking.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/30_Performance_Benchmarking.md)). |
| **IP & Research Deliverables** | Target submission of an IEEE Conference Paper (IEEE PEDES / INDICON) and filing of an Indian Utility Patent application (IPO Chennai Jurisdiction, Form-2 Claims 1–3; see [`32_Future_Roadmap.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/32_Future_Roadmap.md)). |
| **Specialized Multi-Agent System** | LangGraph 0.2.28 multi-agent network combining 6 specialized agents (`SolarForecastingAgent`, `LoadDemandForecastingAgent`, `BatteryHealthMonitoringAgent`, `FaultDetectionAgent`, `EnergyManagementAgent`, `ProductionChatAssistant`, `ProductionAutomationEngine`). |
| **FastAPI WebSocket Backend** | Unified asynchronous FastAPI WebSocket Server on port 8000 acting as the central real-time routing hub between edge firmware, AI agent, Supabase PostgreSQL, and the dashboard frontend. |
| **Sub-10ms Hardware Failsafe** | Dedicated FreeRTOS Core 0 task on ESP32 runs a 100Hz deterministic safety loop ($<10\text{ ms}$ trip latency). Overcurrent and thermal cutoffs operate independently of cloud connectivity. |
| **Tri-Source Power Router** | Autonomously manages Solar PV, Battery storage, and municipal grid fallback across an 8-Channel Relay Module with 3-tier prioritized load shedding (Tier 1: Critical, Tier 2: Important, Tier 3: Flexible). |
| **Full Security Stack** | Supabase Authentication with custom claims RBAC, PostgreSQL Row Level Security (RLS) policies, and secure token-based WebSocket connection handshakes. |
| **Production-Ready DevOps** | Containerized FastAPI microservice, Next.js 15 web application deployed on Vercel, Supabase PostgreSQL cloud platform, and automated GitHub Actions CI/CD pipelines. |

---

## 🎯 Mission & Vision

### Mission Statement

> To engineer a resilient, decentralized microgrid controller that automates energy distribution by bridging sub-10ms deterministic edge hardware with cloud-based predictive AI — ensuring affordable, safe, and uninterrupted renewable power delivery while maximizing energy asset lifespan.

### Vision Statement

> To enable smart buildings, industrial micro-utilities, and off-grid facilities to operate **autonomous, self-healing energy routers** that actively reduce carbon footprints, minimize grid strain during peak demand, and prevent premature battery failure through physics-informed AI.

---

## 📐 High-Level System Architecture

```mermaid
flowchart TD
    subgraph EDGE ["🔌 Edge Layer (ESP32-WROOM-32E)"]
        PV["Primary Source 1:\nSolar Panel (20W Mono)"]
        GRID["Primary Source 2:\nGrid AC (230V to 12V Rectifier)"]
        BAT["Backup Source:\n12V LiFePO4 Battery Bank"]
        RELAY["8-Channel Relay Matrix"]
        SENSORS["Sensors (INA219 V/I, DS18B20 Temp,\nADC Divider, ACS712)"]
        LCD["16x2 I2C LCD Display"]
        ESP["ESP32 Microcontroller\n(Core 0: 100Hz Safety Loop <10ms\nCore 1: WebSocket Comms & Control)"]
        
        PV --> RELAY
        GRID --> RELAY
        BAT --> RELAY
        RELAY --> LOADS["3-Tier Priority Loads\n(Tier 1: Critical | Tier 2: Normal | Tier 3: Sheddable)"]
        SENSORS --> ESP
        ESP --> LCD
        ESP <--> RELAY
    end

    subgraph BACKEND ["⚙️ FastAPI Enterprise Server (Port 8000)"]
        FASTAPI["FastAPI Unified Server\n(Uvicorn Async Engine @ Port 8000)"]
        ROUTERS["12+ Modular API Routers\n(Telemetry, Relays, Energy, AI, WS)"]
        AGENT_CLIENT["Agentic AI Client Bridge\n(Routing, Safety, Memory)"]
        FASTAPI --> ROUTERS
        ROUTERS --> AGENT_CLIENT
    end

    subgraph STORAGE ["💾 Authoritative Data Platform"]
        SUPABASE[("Supabase Cloud\nPostgreSQL 15+ · Auth · Storage · Realtime")]
    end

    subgraph WEBAPP ["💻 Web Application (Port 3000)"]
        DASH["Dashboard & 3D Digital Twin\n(Next.js 15 App + Zustand 5 + Glassmorphic UI)"]
    end

    subgraph AI ["🧠 Agentic AI Subsystem"]
        AGENT["Specialized Agent Swarm (LangGraph)\n• Gemma 4 31B Cloud (Micro Fast Control)\n• GPT-OSS 120B Cloud (Macro Pareto Optimization)\n• Rainflow SoH Tracker & Multi-Task Forecaster"]
    end

    ESP <-->|"Wi-Fi / WebSockets (/ws/telemetry)"| FASTAPI
    FASTAPI <-->|"PostgreSQL / REST"| SUPABASE
    DASH <-->|"WebSockets (/ws/client) / REST"| FASTAPI
    DASH <-->|"Supabase Client SDK / Realtime"| SUPABASE
    AGENT_CLIENT <--> AGENT
```

---

## 📋 Problem Statement & Market Gaps

Modern electrical grids and distributed energy resource (DER) installations face fundamental technical challenges that lead to equipment degradation and economic loss:

### Problem–Solution Matrix

| # | Core Challenge | Industry Impact | GridFlowX Engineering Solution |
| :--- | :--- | :--- | :--- |
| 1 | **Solar Generation Volatility** | Voltage sags, frequency deviations, unstable DC bus under cloud cover | Multi-Task Transformer & Solar Forecasting Agent predict 1-hour ahead solar yield (MAE $\le 12\%$); pre-positions battery state before transients occur. |
| 2 | **Peak-Hour Utility Cost Inflation** | 300–400% time-of-use (ToU) tariff spikes during peak windows | Pareto RL Core arbitrates battery discharge during peak tariff hours; achieves $\ge 15\%$ operational cost reduction. |
| 3 | **Accelerated Battery Degradation** | High C-rates, deep cycling, and thermal stress cut lifespan by $>40\%$ | Online Rainflow cycle extraction with Arrhenius electro-thermal stress penalties ($S_{\text{DoD}}, S_T, S_{\text{SoC}}$) achieves $\ge 20\%$ degradation reduction. |
| 4 | **Rigid / Blind Load Shedding** | Critical systems unceremoniously tripped during emergency undervoltage | 3-tier dynamic load matrix sheds Tier 3 (Flexible) and Tier 2 (Important) while guaranteeing uninterruptible Tier 1 (Critical) power. |
| 5 | **Cloud Failure Vulnerability** | Internet dropouts cause microgrid disconnects or blackout | FreeRTOS Core 0 deterministic 100Hz safety loop operates completely autonomous of cloud connectivity with SPIFFS telemetry buffering. |

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        LEGACY RIGID MICROGRID                            │
│  [Solar Variation] ──► [Unstable Bus] ──► [Deep Discharge] ──► [Decay]   │
│  [Grid Peak Hour]  ──► [Tariff Inflation] ──► [No Load Management]       │
└──────────────────────────────────┬───────────────────────────────────────┘
                                   │ GridFlowX REPLACES THIS
                                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                       GridFlowX SELF-HEALING ROUTER                         │
│  [Transformer Forecast] ──► [Pre-charge Battery] ──► [Optimal Discharge] │
│  [Rainflow SoH Model]   ──► [Arrhenius Penalty]  ──► [Lifespan Ext.]     │
│  [Peak Tariff Window]   ──► [Pareto RL Dispatch] ──► [15%+ Cost Savings] │
│  [Overcurrent/Anomaly]  ──► [Sub-10ms Core 0 Trip]──► [Isolated Branch]  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Objectives

The GridFlowX engineering project is structured around nine specific, measurable, and testable objectives:

| # | Objective | Description |
| :--- | :--- | :--- |
| 1 | **Autonomous Tri-Source Router** | Implement an ESP32-based controller with an 8-channel relay matrix to route Solar PV, Battery, and Grid power to a common DC bus with $<10\text{ ms}$ software trip latency. |
| 2 | **Predictive Multi-Task Forecasting** | Deploy an encoder-decoder Transformer predicting 1-hour ahead solar irradiance ($\text{MAE} \le 12\%$) and load demand ($\text{MAPE} \le 8\%$) for proactive energy dispatch. |
| 3 | **Intelligent 3-Tier Load Management** | Execute a dynamic load-shedding hierarchy isolating Tier 3 (Flexible) and Tier 2 (Important) loads under battery stress, preserving Tier 1 (Critical) operations. |
| 4 | **ML-Driven Fault Detection** | Implement an anomaly detection head isolating incipient faults (e.g., relay contact bounce, capacitor degradation) with $\ge 92\%$ precision and 24–48h warning lead time. |
| 5 | **Formulate Electro-Thermal Rainflow SoH Model** | Derive and implement Rainflow cycle counting integrated with Arrhenius stress factors to quantify real-time battery capacity fade ($\Delta \text{SoH}$) across thermal and depth-of-discharge cycles. |
| 6 | **Pareto Multi-Objective Optimization Core** | Formulate and train a Reinforcement Learning decision core optimizing a vector of three competing cost functions (Grid Cost $f_1$, Degradation $f_2$, Discomfort $f_3$) bounded by safety penalties ($\Psi$). |
| 7 | **Execute HIL Comparative Benchmarking** | Perform benchtop Hardware-in-the-Loop (HIL) experiments comparing GridFlowX against a standard Rule-Based EMS to demonstrate quantitative reductions in grid energy costs ($\ge 15\%$) and battery degradation ($\ge 20\%$). |
| 8 | **Deliver Full-Stack Cyber-Physical Platform** | Deploy a Next.js 15 dashboard + FastAPI WebSocket server + Supabase PostgreSQL real-time pipeline providing $<200\text{ ms}$ edge-to-glass telemetry and secure RBAC overrides. |
| 9 | **Fulfill Research & Patent Deliverables** | Draft and submit an IEEE conference manuscript (IEEE PEDES/INDICON) on the edge-autonomous microgrid router and file an Indian Utility Patent application (IPO Chennai Jurisdiction, Form-2 Claims 1–3). |

### Expected Outcomes

| Metric | Target | Achievement Path |
| :--- | :--- | :--- |
| **Battery SoH Degradation Reduction** | $\ge 20\%$ reduction vs. Rule EMS | Rainflow cycle-counting penalty in Pareto RL reward function ($S_{\text{DoD}}, S_T, S_{\text{SoC}}$) |
| **Peak-Tariff Cost Savings** | $\ge 15\%$ cost reduction | Dynamic tariff-aware Pareto RL dispatch shifting load to solar/battery |
| **Failsafe Trip Latency** | $< 10\text{ ms}$ (software) / $< 15\text{ ms}$ (mechanical) | Core 0 FreeRTOS deterministic 100Hz safety loop with hardware interrupts |
| **HIL Testbed Comparison** | 3 Test Scenarios (Direct, Rule EMS, GridFlowX) | Benchtop programmable load + solar simulator 24h accelerated profile |
| **Academic Deliverables** | 1 IEEE Paper + 1 Utility Patent | Completed experimental dataset + Indian Patent Office Form-2 filing |
| **MPPT Conversion Efficiency** | $94\text{--}97\%$ | High-speed PWM perturbation and incremental conductance tracking |
| **Bidirectional DC-DC Efficiency** | $92\text{--}95\%$ | Temperature-aware switching frequency and synchronous rectification |
| **Relay Switching Contact Life** | $> 100{,}000\text{ cycles}$ | Zero-voltage crossing relay firing and snubber surge suppression |
| **UAEO Solar Forecast MAE** | $\le 12\%$ | Encoder-decoder Transformer with cloud cover attention mechanisms |
| **UAEO Load Forecast MAPE** | $\le 8\%$ | Seasonal decomposition with time-of-day harmonic regressors |
| **Anomaly Detection Precision** | $\ge 92\%$ | Isolation Forest and Autoencoder latent reconstruction thresholding |
| **UAEO Inference Latency** | $< 50\text{ ms}$ (local ONNX) / $< 2500\text{ ms}$ (cloud) | ONNX Runtime CPU execution & Ollama Cloud async client |
| **Dashboard Real-Time Latency** | $< 200\text{ ms}$ | Full-duplex WebSocket multiplexing and Zustand state caching |
| **Edge Autonomy Duration** | $\infty$ (until $\text{SoC} < 5\%$) | Local FreeRTOS state machine with offline SPIFFS data buffering |

---

## 👥 Target Users & Stakeholder Benefits

### User Personas

| Persona | Role | Primary Goals | Access Level |
| :--- | :--- | :--- | :--- |
| **Grid Operator** | Manages daily microgrid operations | Monitor live telemetry, execute manual relay overrides, acknowledge safety alerts | Operator |
| **System Administrator** | Configures safety thresholds and manages users | Edit setpoints, manage RBAC accounts, review immutable audit trails | Admin |
| **Compliance Auditor** | Reviews system history for regulatory compliance | Query historical telemetry, verify SoH metrics, export CSV/JSON audit logs | Auditor |
| **System Supervisor** | Oversees operations and approves overrides | Triage AI task queues, authorize emergency recovery, review fleet KPIs | Supervisor |
| **Field Technician** | Maintains physical hardware | Inspect sensor calibration coefficients, test relay contact resistance, run HIL diagnostics | Operator |

---

## 🔬 Experimental Benchmarking & Research Deliverables

### A. Hardware-in-the-Loop (HIL) Benchtop Setup

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    HARDWARE-IN-THE-LOOP (HIL) BENCHTOP TESTBED               │
│                                                                              │
│  ┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────┐  │
│  │   20W Solar Panel    │   │  230V / 12V Isolated │   │  12V 20Ah LiFePO4│  │
│  │  + Halogen Array     │   │  AC-DC Rectifier     │   │  Battery + BMS   │  │
│  │  (Solar Emulator)    │   │  (Grid Emulator)     │   │  (Storage Bank)  │  │
│  └──────────┬───────────┘   └──────────┬───────────┘   └────────┬─────────┘  │
│             │                          │                        │            │
│             ▼                          ▼                        ▼            │
│     [ Solar INA219 ]           [ Grid INA219 ]          [ Bat INA219/Temp ]  │
│             │                          │                        │            │
│             └──────────────────┬───────┴────────────────────────┘            │
│                                ▼                                             │
│                ┌───────────────────────────────┐                             │
│                │   8-Channel Power Relay Box   │                             │
│                │   (Zero-Cross Optoisolated)   │                             │
│                └───────────────┬───────────────┘                             │
│                                ▼                                             │
│                ┌───────────────────────────────┐                             │
│                │   Programmable DC Loads       │                             │
│                │   • Tier 1: Critical (15W)    │                             │
│                │   • Tier 2: Important (25W)   │                             │
│                │   • Tier 3: Flexible (40W)    │                             │
│                └───────────────────────────────┘                             │
│                                ▲                                             │
│                                │ Control Signals                             │
│                ┌───────────────┴───────────────┐                             │
│                │      ESP32-WROOM-32E Edge     │                             │
│                │  Core 0: 100Hz Safety Loop    │                             │
│                │  Core 1: WebSocket & Comms    │                             │
│                └───────────────────────────────┘                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### Comparative Benchmark Scenarios (24-Hour Accelerated Test Profile)

1. **Scenario A — Direct / Unmanaged Baseline:**
   - Solar directly charges battery via standard diode; loads connected continuously without dynamic arbitration.
   - Grid supplies power whenever connected; no load shedding or tariff-aware dispatch occurs.
   - Battery is cycled deeply until the hardware undervoltage disconnect threshold ($10.0\text{V}$) is tripped.
2. **Scenario B — Conventional Rule-Based EMS:**
   - Static threshold switching based strictly on instantaneous State of Charge ($\text{SoC}$):
     - If $\text{SoC} > 80\%$, power loads from Battery.
     - If $50\% < \text{SoC} \le 80\%$, shed Tier 3 loads.
     - If $\text{SoC} \le 50\%$, switch to Grid supply.
   - No forward-looking solar/load prediction; no battery temperature or cycle-depth degradation mitigation.
3. **Scenario C — Proposed GridFlowX (Rainflow SoH + Pareto RL):**
   - Multi-Task Transformer predicts 1-hour ahead solar irradiance and load demand.
   - Rainflow-Arrhenius electro-thermal model computes real-time marginal capacity fade ($\Delta \text{SoH}$).
   - Pareto Reinforcement Learning agent selects optimal power routing and tier shedding actions balancing energy cost, battery life, and load satisfaction.
   - Deterministic FreeRTOS Core 0 safety loop guarantees sub-10ms failsafe protection.

---

### B. Mathematical Formulations

#### 1. Rainflow-Arrhenius Electro-Thermal SoH Degradation Model

Battery capacity fade $\Delta \text{SoH}$ over an operational horizon is modeled by combining Rainflow cycle extraction with Arrhenius temperature and state-of-charge stress factors:

$$\Delta \text{SoH} = \sum_{k=1}^{K} f(\text{DoD}_k) \cdot S_T(T_k) \cdot S_{\text{SoC}}(\overline{\text{SoC}}_k)$$

Where:
- $\text{DoD}_k$ is the depth-of-discharge of the $k$-th half/full cycle extracted via the online Rainflow counting algorithm.
- $f(\text{DoD}_k) = \alpha \cdot (\text{DoD}_k)^\beta$ is the empirical cycle degradation power law ($\alpha \approx 1.2 \times 10^{-4}$, $\beta \approx 1.8$ for LiFePO4).
- $S_T(T_k)$ is the Arrhenius thermal acceleration factor:
  $$S_T(T_k) = \exp\left[ \frac{E_a}{R} \left( \frac{1}{T_{\text{ref}}} - \frac{1}{T_k} \right) \right]$$
  with activation energy $E_a = 31.7\text{ kJ/mol}$, universal gas constant $R = 8.314\text{ J/(mol}\cdot\text{K)}$, reference temperature $T_{\text{ref}} = 298.15\text{ K}$ ($25^\circ\text{C}$), and instantaneous cell temperature $T_k$ in Kelvin.
- $S_{\text{SoC}}(\overline{\text{SoC}}_k)$ is the average state-of-charge stress factor:
  $$S_{\text{SoC}}(\overline{\text{SoC}}_k) = \exp\left[ k_{\text{SoC}} \cdot (\overline{\text{SoC}}_k - \text{SoC}_{\text{ref}}) \right]$$
  penalizing prolonged operation at high or low average states of charge.

#### 2. Pareto Multi-Objective Reinforcement Learning Optimization

The decision core formulates microgrid energy routing as a constrained Markov Decision Process (CMDP) evaluated over a finite horizon $H$:

$$\min_{\pi} \mathcal{J}(\pi) = \mathbb{E}\left[ \sum_{t=0}^{H} \gamma^t \Big( w_1 f_1(t) + w_2 f_2(t) + w_3 f_3(t) + \Psi(s_t, a_t) \Big) \right]$$

Subject to the Pareto-weighted objective components:
1. **Grid Import Energy Cost ($f_1$):**
   $$f_1(t) = C_{\text{grid}}(t) \cdot P_{\text{grid}}(t) \cdot \Delta t$$
2. **Battery Degradation Monetary Penalty ($f_2$):**
   $$f_2(t) = C_{\text{bat,capital}} \cdot \Delta \text{SoH}(t)$$
3. **Load Discomfort / Shedding Penalty ($f_3$):**
   $$f_3(t) = \sum_{i=1}^{3} \lambda_i \cdot P_{\text{shed}, i}(t) \cdot \Delta t$$
   with priority weights $\lambda_1 = 100.0$ (Critical), $\lambda_2 = 10.0$ (Important), $\lambda_3 = 1.0$ (Flexible).
4. **Hard Safety Barrier Penalty ($\Psi$):**
   $$\Psi(s_t, a_t) = \begin{cases} +\infty, & \text{if } I_{\text{bus}} > I_{\max} \text{ or } T_{\text{bat}} > T_{\max} \text{ or } \text{SoC} < \text{SoC}_{\min} \\ 0, & \text{otherwise} \end{cases}$$

---

### C. Patent & Publication Roadmap

```mermaid
gantt
    title GridFlowX Research & IP Execution Timeline
    dateFormat  YYYY-MM-DD
    section Experimental HIL
    HIL Testbed Commissioning       :done,    des1, 2026-01-15, 2026-02-28
    24-Hour Benchmark Testing       :done,    des2, 2026-03-01, 2026-04-15
    Comparative Data Analytics      :done,    des3, 2026-04-16, 2026-05-30
    section IEEE Publication
    Manuscript Drafting (PEDES/INDICON) :active, pub1, 2026-05-01, 2026-08-30
    Peer Review & Revision Cycle       :         pub2, 2026-09-01, 2026-11-15
    Conference Presentation            :         pub3, 2026-12-01, 2026-12-30
    section Indian Patent (IPO)
    Prior Art Search & Claims Drafting :done,   pat1, 2026-05-15, 2026-06-30
    Form-1 & Form-2 Specification Filing:active, pat2, 2026-07-01, 2026-10-31
    First Examination Report (FER)     :         pat3, 2026-11-01, 2027-04-30
```

#### 1. Academic Conference Publication
- **Target Venue:** IEEE International Conference on Power Electronics, Drives and Energy Systems (IEEE PEDES) / IEEE INDICON.
- **Paper Title:** *"Design and Experimental Validation of an Edge-Autonomous Microgrid Router with Rainflow SoH Optimization and Priority Load Management"*
- **Authorship:** B.E. EEE Capstone Project Team & Faculty Mentors.

#### 2. Intellectual Property (IP) & Patent Filing
- **Jurisdiction:** Indian Patent Office (IPO), Chennai Patent Jurisdiction.
- **Application Type:** Indian Utility Patent (Form-1 Application, Form-2 Complete Specification, Form-3 Statement & Undertaking, Form-5 Declaration of Inventorship).
- **Invention Title:** *"An Edge-Autonomous Microgrid Power Switching System with Real-Time Rainflow Battery Health Optimization"*
- **Core Patent Claims:** Independent Claims 1 (System Architecture), 2 (Battery Health Method), 3 (Pareto Optimization Method).

---

## 📐 Architecture Notes

- **Edge-Cloud Hybrid Resilience:** Operates autonomously at the edge (ESP32 + FreeRTOS) while leveraging cloud intelligence (FastAPI on Port 8000 + LangGraph Multi-Agent Runtime with Gemma 4 31B Cloud & GPT-OSS 120B Cloud). If connectivity drops, FreeRTOS Core 0 continues running local deterministic rule state machines and safety trips without interruption.
- **Unified FastAPI Backend:** Single high-performance asynchronous FastAPI Server on port 8000 acts as the real-time hub for telemetry ingest, AI inference routing, and dashboard synchronization.
- **Supabase PostgreSQL 15+ Data Platform:** Authoritative relational persistence, Supabase Auth with RLS, Storage buckets for operational reports, and Realtime publications.

## 👨‍💻 Developer Notes

- Refer to [`05_Project_Structure_and_Monorepo.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/05_Project_Structure_and_Monorepo.md) for full monorepo layout and coding standards.
- Run `node scripts/dev-all.mjs` to launch all core development processes concurrently.
- All environment variables are documented in `.env.example`.
- Firmware requires PlatformIO or Arduino IDE with ESP32 board package installed.

---

## 🗺️ Related Documents

| Document | Purpose |
| :--- | :--- |
| [`03_Features_and_Functionality.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/03_Features_and_Functionality.md) | Detailed feature specifications, operational scenarios, and state transition diagrams |
| [`04_Tech_Stack.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/04_Tech_Stack.md) | Complete technology stack with engineering justifications and performance trade-offs |
| [`06_System_Architecture.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md) | Detailed architecture diagrams, service communication flows, and failover pathways |
| [`19_Agentic_AI_Model.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/19_Agentic_AI_Model.md) | UAEO architecture, Transformer encoder, Rainflow SoH model, Pareto RL decision core |
| [`18_Data_Collection_and_Preprocessing.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/18_Data_Collection_and_Preprocessing.md) | Sensor data acquisition, windowing, normalization, and synthetic augmentation |
| [`22_Model_Training_and_FineTuning.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/22_Model_Training_and_FineTuning.md) | PyTorch training pipelines, loss functions, learning rate schedules, and validation |
| [`21_Agent_Workflows.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/21_Agent_Workflows.md) | LangGraph agent workflows, prompt templates, tool definitions, and fallbacks |
| [`24_AI_Ethics_and_Governance.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/24_AI_Ethics_and_Governance.md) | Safety bounds, ethical load shedding, fairness metrics, and explainability |
| [`13_Authentication.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/13_Authentication.md) | Supabase Authentication integration, custom claims, and role-based permissions |
| [`15_Security_Rules_and_RLS.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/15_Security_Rules_and_RLS.md) | PostgreSQL RLS policies, input validation schemas, and rate-limiting policies |
| [`14_Access_Control_and_RBAC.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/14_Access_Control_and_RBAC.md) | RBAC matrix, token lifecycle, session revocation, and audit trails |
| [`10_UI_UX_Guidelines.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/10_UI_UX_Guidelines.md) | Design tokens, color palettes, glassmorphic styling, and accessibility standards |
| [`12_State_Management.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/12_State_Management.md) | Zustand store architecture, WebSocket event listeners, and optimistic UI updates |
| [`11_Styling_and_Design_Tokens.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/11_Styling_and_Design_Tokens.md) | Tailwind CSS 4 setup, CSS custom properties, component styles, and animations |
| [`07_User_Journey_Flows.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/07_User_Journey_Flows.md) | Operator workflows, manual override sequences, alert response flows |
| [`29_Testing_and_Quality_Assurance.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/29_Testing_and_Quality_Assurance.md) | Unit tests, integration tests, E2E suites, and hardware mock fixtures |
| [`30_Performance_Benchmarking.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/30_Performance_Benchmarking.md) | Latency benchmarks, HIL empirical results, throughput metrics, and load testing |
| [`23_Model_Drift_Monitoring.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/23_Model_Drift_Monitoring.md) | KS-test drift detection, concept drift mitigation, and automated retraining triggers |
| [`27_Deployment_and_DevOps.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/27_Deployment_and_DevOps.md) | Docker Compose configurations, Vercel frontend, and Supabase cloud setups |
| [`28_Monitoring_and_Logging.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/28_Monitoring_and_Logging.md) | Prometheus metrics, Grafana dashboards, structured JSON logging, and alerting |
| [`31_Incident_Playbooks.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/31_Incident_Playbooks.md) | Step-by-step incident response procedures for electrical and software anomalies |
| [`32_Future_Roadmap.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/32_Future_Roadmap.md) | Version milestones (v1.0 to v4.0), research initiatives (R1–R4), patent timeline |
| [`25_API_Contract.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md) | REST endpoints, WebSocket schemas, and Pydantic validation specs |
| [`17_Database_Schema.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md) | Supabase PostgreSQL schema, tables, foreign keys, and indexes |
| [`09_Hardware_Specification_and_Pinouts.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/09_Hardware_Specification_and_Pinouts.md) | ESP32 pin mappings, sensor specifications, relay wiring, and power bus schematics |
| [`08_Hardware_System_Documentation.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/08_Hardware_System_Documentation.md) | Master electrical and embedded specification for ATmega2560 & ESP32 |
| [`26_Platform_Integration.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/26_Platform_26_Platform_Integration.md) | Complete platform integration across Supabase, Vercel, GCP, and GitHub |
| [`05_Project_Structure_and_Monorepo.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/05_Project_Structure_and_Monorepo.md) | Repository directory layout, file organization, and coding standards |
| [`16_Supabase_Architecture.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/16_Supabase_Architecture.md) | Supabase architecture specification, RLS policies, and Auth setup |
