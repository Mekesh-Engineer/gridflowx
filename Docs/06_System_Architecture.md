# 🏗️ System Architecture

## High-Level Architecture, Component Diagrams, Sequence Diagrams, and Service Communication Protocols

**Document ID:** `DOC-04`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** System Architecture Document (SAD) · Engineering Master Reference  
**Maintained By:** Platform Architecture, AI Systems & Embedded Engineering Team  

---

## 📋 Purpose

This document provides the complete system architecture specification for GridFlowX, detailing the cyber-physical edge-cloud topology, component-level decompositions, inter-service communication protocols, database synchronization pipelines, and end-to-end sequence diagrams for all critical microgrid workflows.

## 🎯 Scope

- Layered architecture overview (Physical $\rightarrow$ Edge $\rightarrow$ Backend Gateway $\rightarrow$ Agentic AI $\rightarrow$ Supabase Cloud $\rightarrow$ Web App)
- Component-level decomposition with interface definitions
- Sequence diagrams for telemetry ingestion, AI Pareto inference, manual overrides, and emergency recovery
- Inter-service communication protocols (WebSockets, REST, Supabase Realtime, Ollama Cloud API)
- Data flow diagrams showing complete request/response lifecycles

**Out of Scope:** AI loss equations and training code (see [`19_Agentic_AI_Model.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/19_Agentic_AI_Model.md), [`22_Model_Training_and_FineTuning.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/22_Model_Training_and_FineTuning.md)) and relational table schemas (see [`17_Database_Schema.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md)).

## 🔗 Dependencies

- Hardware: ESP32-WROOM-32E / ESP32-WROOM-32D / ATmega2560 HIL testbed
- Backend: FastAPI 0.115+ running on port 8000
- AI: Ollama Cloud Dual-Model Runtime (`gemma4:31b-cloud`, `gpt-oss:120b-cloud`) & LangGraph 0.2.28
- Data: Supabase PostgreSQL 15+ (`esdsdkxwgjwambmomcha`)
- Frontend: Next.js 15.1.11 App Router on port 3000

---

## 🏗️ High-Level Cyber-Physical Architecture

```mermaid
flowchart TD
    subgraph EDGE ["🔌 Edge Layer (ESP32-WROOM-32E / FreeRTOS)"]
        SENSORS["Sensor Transducers\n(INA219 V/I, DS18B20 Temp, ACS712)"]
        CORE0["Core 0: Safety Loop (100Hz)\n• < 10ms Trip Response\n• Hardware Interlocking"]
        CORE1["Core 1: Comm Hub\n• Wi-Fi Auto-reconnect\n• WebSocket Client (/ws/telemetry)"]
        RELAY_HW["8-Channel Relay Matrix\n(Optoisolated SPDT Relays)"]
        
        SENSORS --> CORE0
        SENSORS --> CORE1
        CORE0 --> RELAY_HW
        CORE1 <--> RELAY_HW
    end

    subgraph BACKEND ["⚙️ FastAPI Enterprise Backend (:8000)"]
        WS_TEL["/ws/telemetry\nEdge Device Gateway"]
        WS_CLI["/ws/client\nWeb Client Gateway"]
        REST_API["REST API Layer\n(12+ Modular Routers)"]
        CM["ConnectionManager\n(Device & Client Registry)"]
        AGENT_BRIDGE["Agentic Client Bridge\n(Runtime Delegation & Safety Check)"]
        
        WS_TEL --> CM
        WS_CLI --> CM
        REST_API --> CM
        REST_API --> AGENT_BRIDGE
    end

    subgraph AI_LAYER ["🧠 Agentic AI Subsystem"]
        ORCH["Production Agent Orchestrator\n(LangGraph State Graph)"]
        Q_ROUTER["AI Query Router & Intent Classifier"]
        MODELS["Ollama Cloud Dual Models\n• Gemma 4 31B Cloud (Micro Fast)\n• GPT-OSS 120B Cloud (Macro Reasoning)"]
        LOCAL_FALLBACK["Local Ollama Engine\n(qwen2.5:3b / Physics Fallback)"]
        RAG_STORE["RAG Knowledge Store & Episodic Memory"]
        
        AGENT_BRIDGE --> ORCH
        ORCH --> Q_ROUTER
        Q_ROUTER --> MODELS
        MODELS -.->|Fallback| LOCAL_FALLBACK
        ORCH <--> RAG_STORE
    end

    subgraph DATA_PLATFORM ["☁️ Supabase Cloud Platform"]
        SB_AUTH["Supabase Auth (GoTrue)\nJWT Claims & Email Verification"]
        PG_DB["PostgreSQL 15+ Database\n(19 Tables · RLS Policies · Indexes)"]
        SB_RT["Supabase Realtime\n(PostgreSQL WAL Publication)"]
        STORAGE["Encrypted Storage Buckets\n(Reports, Schematics, Firmware)"]
    end

    subgraph FRONTEND ["💻 Next.js 15 Web Application (:3000)"]
        PAGES["App Router Pages\n((public) · auth · dashboard · admin · supervisor)"]
        STORE["Zustand 5 Global Stores\n(authStore, systemStore, energyStore, alertStore)"]
        TWIN["3D Digital Twin Visualizer\n(Three.js + React Three Fiber)"]
        WS_CLIENT["WebSocket Client\n(Exponential Backoff Reconnection)"]
        
        PAGES --> STORE
        PAGES --> TWIN
        STORE <--> WS_CLIENT
    end

    CORE1 <-->|"WebSocket 1Hz Stream\n(Token Handshake)"| WS_TEL
    CM -->|"WebSocket Broadcast\n1Hz Telemetry"| WS_CLI
    WS_CLI <-->|"WebSocket Events"| WS_CLIENT
    FRONTEND -->|"HTTPS REST Calls\nBearer JWT Token"| REST_API
    BACKEND <-->|"Service Role Key / SQL"| PG_DB
    BACKEND -->|"JWT Validation"| SB_AUTH
    FRONTEND <-->|"Supabase Web SDK / SSR"| SB_AUTH
    FRONTEND <-->|"Direct Realtime Subscription"| SB_RT
    ORCH <-->|"Context & Memory Sync"| PG_DB
```

---

## 🧩 Component-Level Decomposition

### 1. Edge Layer (Dual-Core ESP32)
- **Core 0 Task (`TaskSafetyLoop`):** Highest priority FreeRTOS task running deterministically at 100Hz. Samples ADCs, executes the hard failsafe state machine, and triggers emergency relay trip within $<10\text{ ms}$ upon detecting overvoltage ($V > 15.5\text{V}$), overcurrent ($I > 20\text{A}$), or heatsink thermal runaway ($T > 85^\circ\text{C}$).
- **Core 1 Task (`TaskTelemetryComms`):** Runs the asynchronous network loop. Serializes 1Hz JSON telemetry frames, transmits them over `/ws/telemetry` with token authentication, handles incoming relay override frames, and updates the local 16x2 I2C LCD display.

### 2. Enterprise Backend Gateway (FastAPI on Port 8000)
- **Modular Router Layer:** 12+ isolated API routers mounted under `/api/v1/` and root:
  - `/health`, `/api/v1/health`, `/api/ai/health`: Multi-tier service and model health diagnostics.
  - `/api/v1/telemetry/*`: Live readings, historical queries, and rolling KPI aggregations.
  - `/api/v1/relays/*`: Direct relay overrides, emergency lockouts, and supervisor recovery.
  - `/api/v1/energy/*`: Energy balance summaries, solar yields, and grid import analytics.
  - `/api/v1/devices/*`: Microgrid device registry, ping latency, and sensor calibration.
  - `/api/v1/alerts/*`: System alarms, active threshold rule evaluation, and acknowledgments.
  - `/api/v1/forecast/*`: Solar irradiance and electrical load forecasting pipelines.
  - `/api/v1/battery/*`: Rainflow SoH analysis, impedance modeling, and thermal health.
  - `/api/v1/fault/*`: Incipient fault detection, anomaly classification, and diagnostics.
  - `/api/v1/optimization/*`: Pareto multi-objective dispatch and setpoint configurations.
  - `/api/v1/ai/models/*`: Active AI model status, latency metrics, and runtime switching.
  - `/api/v1/agent/*`: Interactive Copilot chat, goal decomposition, and workflow execution.
  - `/ws/telemetry` & `/ws/client`: High-throughput full-duplex WebSocket channels.
- **ConnectionManager:** Maintains separate thread-safe registries for connected hardware nodes and browser clients. Broadcasts 1Hz telemetry frames, alert notifications, and relay state changes.

### 3. Agentic AI Subsystem (LangGraph & Ollama Cloud)
- **Query Router & Intent Classifier:** Categorizes incoming queries into `STATUS_QUERY`, `DIAGNOSTIC_ANALYSIS`, `FORECAST_REQUEST`, `RELAY_OVERRIDE`, `GOAL_PLANNING`.
- **Dual Model Runtime:**
  - `gemma4:31b-cloud`: Low-latency micro-level control, JSON tool calling, and telemetry parsing.
  - `gpt-oss:120b-cloud`: Deep reasoning, Pareto multi-objective optimization, and root-cause analysis.
  - `qwen2.5:3b`: Local Ollama engine fallback for offline execution.
- **Memory & RAG:** Working memory for live 1Hz context, episodic memory for recent conversational turns, and vector knowledge store for technical datasheets and SOPs.

### 4. Authoritative Data Platform (Supabase Cloud)
- **PostgreSQL 15+ Schema:** 19 relational tables with foreign keys, cascading deletes, updated-at triggers, and high-performance indexes.
- **Row Level Security (RLS):** Policies enforced per table for user profile isolation, auditor read-only access, operator controls, and admin overrides.
- **Supabase Realtime:** Publication `supabase_realtime` replicating changes across `telemetry`, `alerts`, `relay_audit`, `devices`, `support_tickets`, `work_orders`, `ai_conversations`, `ai_messages`, `agent_task_queue`, and `audit_logs`.

### 5. Frontend Operator Console (Next.js 15)
- **App Router Layout:** Clean route hierarchy featuring public marketing pages `(public)`, authentication `(auth)`, and operational consoles `dashboard/`, `admin/`, `supervisor/`, `operator/`.
- **State Management:** Zustand 5 stores (`authStore`, `systemStore`, `energyStore`, `alertStore`) paired with TanStack Query v5 for server data synchronization.
- **3D Digital Twin:** Interactive 3D microgrid model built with React Three Fiber, showing dynamic energy flows and live contactor states.

---

## 🔄 End-to-End Sequence Diagrams

### 1. 1Hz Real-Time Telemetry Ingestion & Live Broadcast

```mermaid
sequenceDiagram
    autonumber
    participant ESP32 as ESP32 Edge (Core 1)
    participant WS_TEL as FastAPI /ws/telemetry
    participant CM as ConnectionManager
    participant PG as Supabase PostgreSQL
    participant WS_CLI as FastAPI /ws/client
    participant UI as Next.js Dashboard

    ESP32->>WS_TEL: Send 1Hz Telemetry JSON Frame
    WS_TEL->>WS_TEL: Validate Device Token & Timestamp
    WS_TEL->>CM: Update Active Device State
    
    par Async DB Persistence
        WS_TEL->>PG: Batch Insert into public.telemetry
    and Live WebSocket Broadcast
        CM->>WS_CLI: Broadcast Telemetry Payload
        WS_CLI-->>UI: Deliver 1Hz Frame over WebSocket
        UI->>UI: Update Zustand systemStore & 3D Digital Twin
    end
```

### 2. Autonomous Multi-Agent Pareto Energy Optimization

```mermaid
sequenceDiagram
    autonumber
    participant CRON as Scheduler / Anomaly Trigger
    participant ORCH as Agent Orchestrator (LangGraph)
    participant RAG as RAG & Memory Manager
    participant CLOUD_LLM as Ollama Cloud (GPT-OSS 120B)
    participant SAFE as Failsafe Envelope (IEC 62109)
    participant BACKEND as FastAPI Backend
    participant ESP32 as ESP32 Edge Controller

    CRON->>ORCH: Trigger Optimization Cycle (15-min interval)
    ORCH->>RAG: Assemble Context (96-step Telemetry + Tariffs + Rainflow SoH)
    RAG-->>ORCH: Return Grounded State Tensor
    
    ORCH->>CLOUD_LLM: Solve Pareto CMDP (Minimize Cost + Degradation + Discomfort)
    CLOUD_LLM-->>ORCH: Proposed Action Vector [P_bat, RelayStates, ShedTier]
    
    ORCH->>SAFE: Validate Proposed Actions Against Safety Invariants
    
    alt Invariants Passed
        SAFE-->>ORCH: Action Approved
        ORCH->>BACKEND: Dispatch Relay Commands
        BACKEND->>ESP32: Send WebSocket Command Frame
        ESP32->>ESP32: Actuate Relay Matrix & Return ACK
        BACKEND->>ORCH: Execution Verified
    else Invariant Violation Detected
        SAFE-->>ORCH: REJECT Action (e.g., Tier 1 Shedding Forbidden)
        ORCH->>ORCH: Fallback to Deterministic Heuristic Plan
    end
```

### 3. Operator Manual Relay Override with Audit Trail

```mermaid
sequenceDiagram
    autonumber
    actor Operator as Grid Operator
    participant UI as Next.js Dashboard
    participant API as FastAPI /api/v1/relays/override
    participant AUTH as Supabase Auth (JWT)
    participant SAFE as Safety Validator
    participant CM as ConnectionManager
    participant ESP32 as ESP32 Edge Controller
    participant DB as Supabase public.relay_audit

    Operator->>UI: Click Relay Toggle (Relay #5: Tier 2 Load)
    UI->>UI: Open Confirmation Modal & Input Justification
    Operator->>UI: Confirm Override Action
    
    UI->>API: POST /api/v1/relays/override (Bearer JWT + Payload)
    API->>AUTH: Validate JWT & Check Operator Role Claim
    AUTH-->>API: User Validated (role: 'operator')
    
    API->>SAFE: Validate Action (Relay #5 shed permitted)
    SAFE-->>API: Safety Check Passed
    
    API->>CM: Dispatch OVERRIDE Frame to Target Device
    CM->>ESP32: WebSocket Message {action: "OVERRIDE", relay: 5, state: false}
    ESP32->>ESP32: Actuate Relay Driver & Return ACK
    ESP32-->>CM: ACK Received
    
    API->>DB: Record in public.relay_audit & public.audit_logs
    API-->>UI: HTTP 200 {status: "override_active", expiresAt: "..."}
    UI->>UI: Update UI Badge & Start 30-min Countdown
```

### 4. Emergency Shutdown & Administrator Recovery Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Admin as System Administrator
    participant ESP32 as ESP32 Edge (Core 0)
    participant API as FastAPI /api/v1/relays/recovery
    participant AUTH as Supabase Auth (Admin Check)
    participant DB as Supabase PostgreSQL
    participant UI as Dashboard Emergency Screen

    Note over ESP32: Hardware Fault Detected (Heatsink > 85°C)
    ESP32->>ESP32: Core 0 Hardware Trip (Open all non-critical contactors)
    ESP32->>ESP32: Set Persistent Failsafe Latch Active
    
    ESP32-->>UI: Broadcast LATCHED_FAULT State
    UI->>UI: Display Full-Screen Emergency Lockout Banner
    
    Note over Admin,UI: Admin conducts physical inspection & cools unit
    Admin->>UI: Click "Authorize Emergency Recovery"
    UI->>API: POST /api/v1/relays/recovery {adminConfirmation: true, reason: "Inspection Complete"}
    
    API->>AUTH: Verify Admin Role Privilege
    AUTH-->>API: Admin Privilege Confirmed
    
    API->>ESP32: Send CLEAR_LATCH Command Frame
    ESP32->>ESP32: Reset Core 0 Latch & Re-engage Base Power Routing
    ESP32-->>API: Latch Cleared ACK
    
    API->>DB: Log Recovery Event in public.audit_logs
    API-->>UI: HTTP 200 {status: "recovery_authorized"}
    UI->>UI: Clear Emergency Overlay & Resume Live Telemetry
```
