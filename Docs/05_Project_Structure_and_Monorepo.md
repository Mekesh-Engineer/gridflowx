# 📂 Project Structure & Coding Conventions

## Technical Monorepo Directory Blueprint, Coding Standards, and File Organization

**Document ID:** `DOC-STRUCTURE`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Engineering Reference · Development Standards  
**Maintained By:** Platform Architecture & Engineering Team  
**Related Specs:** [04_Tech_Stack.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/04_Tech_Stack.md) · [06_System_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md) · [26_Platform_26_Platform_Integration.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/26_Platform_26_Platform_Integration.md) · [17_Database_Schema.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md)

---

## 📋 Purpose & Architectural Scope

This document defines the production monorepo directory structure, file organization, naming conventions, and coding standards for the GridFlowX platform. The repository is structured as a unified cyber-physical monorepo integrating:
1. **Next.js 15 App Router Frontend** (`frontend/`)
2. **FastAPI Python Backend Gateway** (`backend/`)
3. **Agentic AI & LangGraph Swarm** (`agentic-ai/`)
4. **Supabase PostgreSQL Migrations & Configuration** (`supabase/`)
5. **Firmware & Proteus Simulation** (`firmware/`)
6. **Integration & Validation Test Suites** (`test/`)
7. **Canonical Engineering Documentation** (`docs/`)

---

## 🏗️ Repository Directory Tree

```text
gridflowx-app1/
│
├── frontend/                               # Next.js 15.1.11 (React 19, TS 5.7, Tailwind 4)
│   ├── app/                                # Next.js App Router Tree (69+ routes)
│   │   ├── layout.tsx                      # Root Layout (ThemeProvider, Toast Container)
│   │   ├── page.tsx                        # Public Glassmorphic Landing Page
│   │   ├── providers.tsx                   # Client Providers (QueryClient, AuthContext)
│   │   ├── login/ & register/              # Supabase GoTrue Auth Pages
│   │   ├── profile/ & settings/            # User Profile & App Configuration
│   │   ├── dashboard/                      # Core Microgrid Operational Views
│   │   │   ├── page.tsx                    # Live Telemetry & Quick Action Overview
│   │   │   ├── energy/                     # Solar, Battery, Grid, Load Breakdown
│   │   │   ├── relays/                     # 8-Channel Relay Matrix & Override Panel
│   │   │   ├── battery/                    # BESS SoH/SoC Arrhenius Analytics
│   │   │   ├── alerts/                     # Diagnostic Alarms & Alert Rules
│   │   │   ├── ai-copilot/                 # Interactive Agentic AI Copilot Chat
│   │   │   ├── twin/                       # 3D Cyber-Physical Digital Twin (Three.js)
│   │   │   ├── diagnostics/                # Anomaly Root-Cause Analysis
│   │   │   ├── analytics/                  # Financial ROI & Carbon Offsets
│   │   │   └── admin/                      # User Management, Audit Logs, Settings
│   │   └── api/                            # Next.js Server Route Handlers
│   ├── components/                         # Modular React 19 UI Presentation Components
│   │   ├── ui/                             # Radix UI Primitives (Button, Dialog, Card, Input)
│   │   ├── charts/                         # Recharts & Canvas Visualizations
│   │   ├── copilot/                        # Floating AI Assistant & Plan Inspector
│   │   ├── digital-twin/                   # 3D Microgrid Canvas (@react-three/fiber)
│   │   ├── layout/                         # HeaderBar, SidebarNav, Footer, Breadcrumbs
│   │   └── relays/                         # RelayCard, InterlockBadge, FailsafeTrigger
│   ├── features/                           # Domain-Driven Subsystems
│   ├── hooks/                              # Custom React Hooks (useAuth, useTelemetry, useWebSocket)
│   ├── lib/                                # Client Configurations & Utilities
│   │   ├── supabase/                       # Supabase Browser, Server, SSR Client Helpers
│   │   └── utils.ts                        # Styling & Classnames Merging Helper (clsx, twMerge)
│   ├── services/                           # HTTP & Supabase Data Access Services
│   ├── store/                              # Zustand 5 Global Stores
│   │   ├── authStore.ts                    # User Session & JWT Role Claims
│   │   ├── systemStore.ts                  # 1Hz Real-Time Telemetry & WebSocket State
│   │   ├── energyStore.ts                  # Historical Flows & Optimizer Recommendations
│   │   └── alertStore.ts                   # Active Alarms & Acknowledgment Queue
│   ├── styles/                             # CSS Entry & Tokens
│   │   └── globals.css                     # Tailwind 4 PostCSS & CSS Custom Properties
│   ├── types/                              # Strict TypeScript Interfaces & Contracts
│   ├── package.json                        # Frontend NPM Dependencies
│   └── tsconfig.json                       # Path Alias Configurations (@/* -> ./*)
│
├── backend/                                # Python 3.11+ FastAPI Gateway Server (:8000)
│   ├── api/                                # Modular API Routers
│   │   ├── health_router.py                # Liveness & Readiness Probes
│   │   ├── telemetry_router.py             # 1Hz Real-Time Sensor Ingestion & REST
│   │   ├── relays_router.py                # 8-Channel Relay Actuation & Override Latches
│   │   ├── energy_router.py                # Solar, Battery, Grid Power Balancing
│   │   ├── devices_router.py               # Edge Gateway Registration & Status
│   │   ├── alerts_router.py                # Alarms, Diagnostics & Threshold Rules
│   │   ├── forecasting_router.py           # Solar GHI & Load Demand Predictions
│   │   ├── battery_router.py               # Battery SoC, SoH & Degradation Tracking
│   │   ├── fault_router.py                 # Anomaly Detection & Failure Mode Isolation
│   │   ├── optimization_router.py          # Pareto Multi-Objective Optimization
│   │   ├── ai_models_router.py             # Model Checkpoints & ONNX Inference Metadata
│   │   ├── agent_router.py                 # Multi-Agent Coordination Endpoints
│   │   └── websockets_router.py            # High-Frequency Broadcast WebSocket Hubs
│   ├── core/                               # App Configuration, CORS, Security Settings
│   ├── database/                           # Supabase PostgreSQL Client & Repositories
│   ├── integrations/                       # Hardware Bridge & Supabase Realtime Sync
│   ├── middleware/                         # Auth Token Verification & Rate Limiting
│   ├── services/                           # Simulation Physics & Agentic Bridge Clients
│   │   ├── agentic_client.py               # Subprocess / HTTP Bridge to `agentic-ai/`
│   │   └── telemetry_sim.py                # Physics-Grounded Fallback Sensor Engine
│   └── main.py                             # FastAPI ASGI Entrypoint
│
├── agentic-ai/                             # Autonomous Agentic AI Subsystem (LangGraph 0.2.28)
│   ├── agents/                             # 6 Specialized Autonomous AI Agents
│   │   ├── solar_forecasting.py            # Solar GHI & Cloud Albedo Forecaster
│   │   ├── load_forecasting.py             # Consumer Load Demand Forecaster
│   │   ├── battery_health.py               # Rainflow-Arrhenius SoH Estimator
│   │   ├── fault_detection.py              # Mahalanobis Anomaly & Root Cause Analyzer
│   │   ├── energy_management.py            # CMDP PPO Pareto Energy Dispatcher
│   │   ├── chat_assistant.py               # Production Operator Copilot & NLP Synthesizer
│   │   ├── automation_engine.py            # Autonomous Closed-Loop Decision Engine
│   │   └── orchestrator.py                 # LangGraph Multi-Agent Orchestrator
│   ├── memory/                             # Episodic Buffer & Semantic Working Memory
│   ├── prompts/                            # System Prompts & Intent Schemas (`chat_prompts.py`)
│   ├── rag/                                # Vector Document Retrieval (Supabase pgvector)
│   ├── services/                           # Ollama Cloud Engine (`gemma4:31b-cloud`, `gpt-oss:120b-cloud`)
│   ├── tools/                              # Domain-Specific Executable Tool Registry (15+ Tools)
│   └── utils/                              # JWT Verification & Safety Envelope Filters
│
├── supabase/                               # Supabase Cloud Database Infrastructure
│   ├── migrations/                         # Version-Controlled SQL Migrations
│   │   ├── 20261001000000_gridflowx_schema.sql # 19 Authoritative Tables & RLS Policies
│   │   └── 20261001000002_supplement_schema.sql# Supplemental Indexes & Functions
│   ├── unified_setup.sql                   # Complete Standalone Setup DDL
│   └── config.toml                         # Supabase Local CLI Configuration
│
├── firmware/                               # Embedded Systems & Simulation Files
│   ├── hardware/                           # Proteus 9 Simulation Schematics & BOM
│   ├── esp32/                              # ESP32-WROOM-32E FreeRTOS Dual-Core Firmware
│   └── mega2560/                           # ATmega2560 Hard Real-Time Relay Firmware
│
├── docs/                                   # Canonical Production System Documentation (38 Files)
│   ├── 01_Project_Overview.md ... 32_Future_Roadmap.md
│   ├── 25_API_Contract.md                     # Comprehensive REST & WebSocket Specification
│   ├── 20_Agentic_AI_Prompt_Design.md         # Prompt Engineering & Structured JSON Output Specs
│   ├── 17_Database_Schema.md                  # 19-Table Schema, Foreign Keys & DDL
│   ├── 09_Hardware_Specification_and_Pinouts.md                    # ESP32 Pin Mapping, Sensors, Relays, LCD
│   ├── 08_Hardware_System_Documentation.md    # Master Electrical Engineering & Proteus 9 Spec
│   ├── 26_Platform_Integration.md                      # Supabase, Vercel, GCP, GitHub Integration Guide
│   ├── 05_Project_Structure_and_Monorepo.md                 # This Monorepo Structure Reference
│   ├── 16_Supabase_Architecture.md            # Data Architecture & RLS Security Rules
│   └── pages/                              # Detailed Page & View Specifications (6 Files)
│
├── test/                                   # Full-Stack Automated Test Suites
│   ├── test_backend_suite.py               # 18-Endpoint FastAPI Verification Suite
│   ├── test_ai_suite.py                    # 16-Test Multi-Agent & Tool Calling Suite
│   ├── test_query_router.py                # Grounded NLP Intent Classification Suite
│   └── unit/ & integration/                # Node.js Test Runner Suites
│
├── scripts/                                # Utility & Lifecycle Automation Scripts
│   ├── run_backend.py                      # FastAPI Backend Launcher
│   ├── run_frontend.js                     # Next.js Frontend Launcher
│   └── run_all.py                          # Unified Orchestration Launcher
│
├── .env.example                            # Safe Environment Variable Template
├── package.json                            # Monorepo Root Script Definitions
└── requirements.txt                        # Root Python Dependencies (FastAPI, LangGraph, Supabase)
```

---

## 📏 Naming Conventions

| Domain / Language | Element | Convention | Example |
| :--- | :--- | :--- | :--- |
| **Files & Folders** | Directories | `kebab-case` / `snake_case` | `components/ui/`, `agentic-ai/` |
| **TypeScript / React** | Components | `PascalCase.tsx` | `SankeyPowerFlow.tsx`, `RelayMatrix.tsx` |
| **TypeScript / React** | Custom Hooks | `camelCase.ts` (`use*`) | `useAuth.ts`, `useTelemetry.ts` |
| **TypeScript / React** | Zustand Stores | `camelCase.ts` (`*Store`) | `authStore.ts`, `systemStore.ts` |
| **TypeScript / React** | Interfaces & Types | `PascalCase` | `TelemetrySnapshot`, `RelayCommand` |
| **Python** | Modules / Files | `snake_case.py` | `telemetry_router.py`, `chat_assistant.py` |
| **Python** | Classes | `PascalCase` | `ProductionChatAssistant`, `TelemetryInfeed` |
| **Python** | Functions / Methods | `snake_case` | `calculate_soh()`, `execute_relay_switch()` |
| **SQL (Supabase)** | Table Names | `snake_case` (plural) | `user_profiles`, `relay_audit` |
| **SQL (Supabase)** | Column Names | `snake_case` | `battery_soc_pct`, `created_at` |
| **Environment** | Config Variables | `UPPER_SNAKE_CASE` | `NEXT_PUBLIC_SUPABASE_URL`, `OLLAMA_MODEL_NAME` |

---

## ⚙️ Coding Standards & Architectural Principles

### 1. Frontend Standards (Next.js 15 + React 19 + TypeScript 5.7)
- **Component Separation:** Maintain strict separation between server-rendered layouts and interactive client components (`'use client'`).
- **Reactive Zustand Stores:** Telemetry streams from WebSockets are piped directly to `systemStore.ts` without triggering unneeded component re-renders.
- **Glassmorphic Styling:** Utilize Tailwind CSS 4 design tokens (`bg-slate-900/60`, `backdrop-blur-md`, `border-white/10`) for consistent visual aesthetics.
- **Strict Typing:** Prohibit `any` types; all API responses and store payloads must adhere to contracts in `types/`.

### 2. Backend Standards (FastAPI + Pydantic v2)
- **Modular Router Pattern:** Group related endpoints into dedicated routers in `backend/api/`.
- **Asynchronous Execution:** Use asynchronous route handlers (`async def`) and non-blocking database queries via `supabase-py`.
- **Strong Typing & Validation:** All request and response bodies must use validated Pydantic models.

### 3. Agentic AI Standards (LangGraph 0.2.28 + Ollama Cloud)
- **Safety Supremacy:** All control actions proposed by AI agents must pass the deterministic safety envelope before execution.
- **Dual-Model Dispatching:** Route real-time micro-control to `gemma4:31b-cloud` (< 250ms) and complex macro-optimization to `gpt-oss:120b-cloud`.
- **Tool Grounding:** Ground all responses in real-time telemetry and retrieved knowledge; handle tool failures gracefully.

### 4. Firmware Standards (ESP32 FreeRTOS C++)
- **Dual-Core Isolation:** Core 0 executes deterministic 100Hz safety loops; Core 1 handles network routines and I2C LCD updates.
- **Break-Before-Make:** Enforce 60ms dead-time between source relay transitions to eliminate AC/DC cross-conduction.

---

## 🗺️ Cross-Reference Links

| Document | Purpose |
|:---|:---|
| [01_Project_Overview.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/01_Project_Overview.md) | High-level PRD and executive summary |
| [04_Tech_Stack.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/04_Tech_Stack.md) | Technology version matrix and dependency catalog |
| [06_System_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md) | End-to-end data flow and architectural blueprints |
| [17_Database_Schema.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md) | 19-table Supabase PostgreSQL schema reference |
| [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md) | Complete REST API & WebSocket specifications |
