# 🛠️ Technology Stack & Architecture Justifications

## 2026 Core Languages, Frameworks, Libraries, and Cloud Infrastructure

**Document ID:** `DOC-03`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · Technology Reference · Engineering Portfolio  
**Maintained By:** Platform Architecture, AI Systems & Embedded Systems Team  

---

## 📋 Purpose

This document provides a comprehensive inventory of every technology, framework, library, and infrastructure component used in the GridFlowX platform. Each selection includes engineering justifications explaining why it was chosen over alternatives, performance characteristics, version requirements, and upgrade paths. This document reflects the production 2026 architecture spanning Next.js 15, React 19, FastAPI on port 8000, Ollama Cloud Dual-Model Agentic AI runtime, Supabase PostgreSQL 15+, and ESP32 FreeRTOS firmware.

## 🎯 Scope

- Complete technology stack across all system layers (edge, backend, AI, frontend, storage, cloud)
- Engineering rationale for each technology choice with modern 2026 alternatives
- Version compatibility matrix and pinning strategy
- TypeScript 5.7+ as the primary frontend standard
- Authoritative Supabase platform integration (PostgreSQL 15+, Supabase Auth, Storage, Realtime, RLS)
- Ollama Cloud Dual-Model Agentic AI runtime (`gemma4:31b-cloud` and `gpt-oss:120b-cloud` with local `qwen2.5:3b` fallback)
- LangGraph 0.2.28 multi-agent state orchestration
- FastAPI WebSockets for real-time 1Hz telemetry streaming and relay control
- Vercel and Docker containerization topology
- Hardware requirements for physical and AI workloads

**Out of Scope:** Application-level page wireframes (see [`10_UI_UX_Guidelines.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/10_UI_UX_Guidelines.md)) and database entity schemas (see [`17_Database_Schema.md`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md)).

## 📌 Assumptions & Constraints

**Assumptions:**
- TypeScript is enforced across all frontend code in strict mode.
- Python 3.11+ is the standard backend and agentic AI runtime.
- Supabase PostgreSQL 15+ serves as the authoritative persistence and auth provider.
- Dual-core ESP32 provides isolated hardware execution on Core 0.
- Ollama Cloud provides sub-2500ms multi-step reasoning with deterministic fallback.

**Constraints:**
- ESP32 flash memory limits total firmware to 4MB for dual-partition OTA.
- FreeRTOS Core 0 hardware safety loop requires deterministic $< 10\text{ ms}$ response.
- Browser telemetry rendering is throttled to 1Hz to maintain 60fps glassmorphic rendering.

---

## 💻 2026 Tech Stack Overview

### Core Platform Technologies

| Layer | Technology | Version | Key Libraries / Tools |
| :--- | :--- | :--- | :--- |
| **Edge Hardware** | ESP32-WROOM-32E / 32D | Dual Core 240MHz | FreeRTOS, Arduino Core, PlatformIO |
| **Edge Language** | C++ | C++17 | ESP-IDF, ArduinoJson, INA219, OneWire |
| **Backend Runtime** | Python | 3.11+ | FastAPI 0.115+, Uvicorn 0.31+, Pydantic 2.9+ |
| **AI Cloud Models** | Ollama Cloud | v1 API | `gemma4:31b-cloud`, `gpt-oss:120b-cloud` |
| **Local AI Engine** | Ollama Engine / PyTorch | 2.4+ / 1.19+ | `qwen2.5:3b`, LangGraph 0.2.28, ONNX Runtime |
| **Data Analytics** | SciPy & Statsmodels | 1.14+ / 0.14+ | Pandas 2.2+, NumPy 1.26+, Scikit-learn 1.5+ |
| **Frontend Framework**| Next.js | 15.1.11 | React 19.0.0, App Router, Turbopack |
| **Frontend Styling** | Tailwind CSS & Radix UI | Tailwind 4.x / Radix UI | `@tailwindcss/postcss`, shadcn/ui, Sonner |
| **Frontend State** | Zustand & TanStack Query| Zustand 5.0+, TanStack 5.59+ | Client global state, server cache & mutations |
| **3D Visualization** | Three.js & Fiber | Three.js 0.185+, R3F 9.6+ | `@react-three/fiber`, `@react-three/drei` |
| **Database & Auth** | Supabase Platform | PostgreSQL 15+ | `supabase-js` 2.117+, `@supabase/ssr` 0.12+, RLS |
| **Realtime Gateway** | WebSockets (Native ASGI)| 13.1+ | `/ws/telemetry` (100Hz edge), `/ws/client` (1Hz UI) |
| **Deployment / CI** | Vercel & Docker | Latest | Multi-stage Dockerfile, GitHub Actions, `dev-all.mjs` |

---

## ⚖️ Detailed Engineering Rationale & Technology Choices

### 1. Frontend: Next.js 15, React 19, and TypeScript 5.7

```
BEFORE (Traditional SPA)          AFTER (Next.js 15 App Router + React 19)
├─ Heavy client bundles           ├─ React Server Components (RSC) for fast initial paint
├─ Client-side auth waterfalls   ├─ Server-side cookie session verification via @supabase/ssr
├─ Loose type checking           ├─ TypeScript 5.7 strict typing across all interfaces
└─ Plain CSS / bulky libs        └─ Tailwind CSS 4 + Radix UI + Glassmorphic tokens
```

**Why Next.js 15 & React 19 in 2026:**
- **React Server Components (RSC):** Static public marketing pages and server-rendered dashboards load instantly without shipping large hydration bundles.
- **Next.js App Router Architecture:** Clean route group organization `(public)`, `(auth)`, `dashboard/`, `admin/`, `supervisor/`, `operator/` with native `layout.tsx`, `loading.tsx`, and `error.tsx` error boundaries.
- **Turbopack Compiler:** Sub-100ms local development hot-module reloading.
- **TypeScript 5.7:** Strict compile-time validation of all telemetry payloads, relay commands, and Supabase database types.

### 2. Primary Data Platform: Supabase Cloud & PostgreSQL 15+

```mermaid
flowchart TD
    CLIENT["💻 Next.js 15 Frontend"]
    FASTAPI["⚙️ FastAPI Backend (:8000)"]
    AI_RUNTIME["🧠 Agentic AI Runtime"]
    
    subgraph SUPABASE ["☁️ Supabase Authoritative Platform"]
        AUTH["🔐 Supabase Auth (GoTrue)"]
        PG["🐘 PostgreSQL 15+ Database\n(19 Tables · RLS · Indexes)"]
        RT["📡 Supabase Realtime (WAL Replication)"]
        STORAGE["📦 Encrypted Storage Buckets"]
    end

    CLIENT -->|JWT Auth / Cookies| AUTH
    CLIENT -->|Direct Realtime Sync| RT
    CLIENT -->|REST / WebSockets| FASTAPI
    FASTAPI -->|Service Role / SQL| PG
    FASTAPI -->|JWT Validation| AUTH
    AI_RUNTIME -->|Session / Memory Persistence| PG
    PG --> RT
```

**Why Supabase Over Legacy NoSQL Solutions:**
- **ACID Relational Integrity:** Complex microgrid relationships (Devices $\leftrightarrow$ Telemetry $\leftrightarrow$ Relay Audits $\leftrightarrow$ Alerts $\leftrightarrow$ Work Orders) require strict foreign key constraints and transactional integrity.
- **PostgreSQL 15+ Performance:** High-frequency indexing (`idx_telemetry_device_timestamp`) allows fast time-series analytical queries across millions of sensor frames.
- **Row Level Security (RLS):** Granular security policies enforced at the database engine level based on JWT claims (`auth.uid()`, `auth.jwt() ->> 'role'`).
- **Unified Identity & Realtime:** Supabase Auth handles email verification, password reset, and OAuth natively, while Realtime broadcasts table changes to connected clients.

### 3. Agentic AI Runtime: Ollama Cloud Dual-Model System & LangGraph

```mermaid
flowchart LR
    QUERY["Operational Task / Prompt"] --> ROUTER{"AI Query Router\n(Intent & Complexity)"}
    
    ROUTER -->|Micro Fast Control < 250ms| GEMMA["Google Gemma 4 31B Cloud\n(gemma4:31b-cloud)\n• Tool Calling\n• Anomaly Diagnostics\n• Telemetry Inspection"]
    ROUTER -->|Macro Strategic Reasoning| GPT_OSS["GPT-OSS 120B Cloud\n(gpt-oss:120b-cloud)\n• Pareto Multi-Objective Optimization\n• Day-Ahead Dispatch Planning\n• Complex Root-Cause Analysis"]
    
    GEMMA -.->|Offline Fallback| LOCAL["Local Ollama Engine\n(qwen2.5:3b / qwen2.5:latest)"]
    GPT_OSS -.->|Error Fallback| GEMMA
    
    GEMMA --> SAFE["Hardware Failsafe Envelope (IEC 62109)"]
    GPT_OSS --> SAFE
    LOCAL --> SAFE
    SAFE --> RELAYS["8-Channel Relay Actuation"]
```

**Why the Dual Cloud Model Architecture:**
- **Task-Specialized Latency & Reasoning:**
  - `gemma4:31b-cloud` delivers high token throughput and low latency for instantaneous tool selection, telemetry parsing, and conversational UI streaming.
  - `gpt-oss:120b-cloud` provides deep reasoning capabilities for multi-constraint mathematical optimization (balancing grid tariffs, battery degradation penalties, and load shedding discomfort).
- **LangGraph 0.2.28 Orchestration:** State-graph cyclic reasoning with structured checkpointing, human-in-the-loop task queues (`public.agent_tasks`), and episodic memory (`public.ai_memory`).
- **Resilient Fallback Ladder:** If cloud inference times out ($> 2500\text{ ms}$) or loses connectivity, the system falls back to the local Ollama engine (`qwen2.5:3b`), and ultimately to deterministic FreeRTOS hardware state machines.

### 4. Enterprise Backend: FastAPI 0.115+ & Python 3.11+

```
FastAPI Server Architecture (Port 8000)
├── api/
│   ├── health_router.py          # /health, /api/v1/health, /api/ai/health
│   ├── telemetry_router.py       # /api/v1/telemetry/live, /history, /kpi
│   ├── relays_router.py          # /api/v1/relays/states, /override, /recovery
│   ├── energy_router.py          # /api/v1/energy/summary, /analytics
│   ├── devices_router.py         # /api/v1/devices, /devices/{id}/calibration
│   ├── alerts_router.py          # /api/v1/alerts, /alerts/{id}/acknowledge
│   ├── forecasting_router.py     # /api/v1/forecast/solar, /load, /combined
│   ├── battery_router.py         # /api/v1/battery/health, /soh-cycle-analysis
│   ├── fault_router.py           # /api/v1/fault/anomalies, /diagnose
│   ├── optimization_router.py    # /api/v1/optimization/dispatch, /parameters
│   ├── ai_models_router.py       # /api/v1/ai/models, /models/switch
│   ├── agent_router.py           # /api/v1/agent/chat, /task, /workflow/execute
│   └── websockets_router.py      # /ws/telemetry (devices), /ws/client (web)
├── middleware/                   # CORS, Structured Request Logging, Error Handling
├── services/                     # Telemetry Engine, Physics Simulator, Agentic Client Bridge
└── websocket/                    # ConnectionManager (Clients & Edge Devices Registry)
```

**Why FastAPI in 2026:**
- **Asynchronous Concurrency:** Native Python `asyncio` handles thousands of concurrent WebSocket connections and streaming SSE chat tokens with negligible CPU overhead.
- **Pydantic v2 Type Safety:** Ultra-fast Rust-powered validation of all incoming telemetry frames and relay override parameters.
- **Integrated AI Ecosystem:** Direct in-process or HTTP delegation to PyTorch, LangGraph, SciPy, and Ollama Cloud without inter-language serialization penalties.

### 5. Edge Hardware: ESP32 Dual-Core FreeRTOS

- **Core 0 (Hardware Safety Loop):** Runs a deterministic 100Hz loop executing ADC acquisition (voltage divider, ACS712 current sensors), overcurrent detection, thermal runaway cutoffs ($T > 85^\circ\text{C}$), and hardware interlocking ($<10\text{ ms}$ response).
- **Core 1 (Communication Hub):** Manages Wi-Fi networking, WebSocket client (`/ws/telemetry`), JSON serialization/deserialization, and 16x2 I2C LCD updates at 1Hz.

---

## 📦 Version Pinning & Dependency Matrix

### Frontend (`frontend/package.json`)
```json
{
  "dependencies": {
    "next": "15.1.11",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "typescript": "^5.7.0",
    "@tailwindcss/postcss": "^4.3.2",
    "tailwindcss": "^4.0.0-alpha.30",
    "@supabase/supabase-js": "^2.117.2",
    "@supabase/ssr": "^0.12.7",
    "zustand": "^5.0.14",
    "@tanstack/react-query": "^5.59.0",
    "@react-three/fiber": "^9.6.1",
    "@react-three/drei": "^10.7.7",
    "three": "^0.185.1",
    "sonner": "^2.0.7",
    "framer-motion": "^12.42.2",
    "lucide-react": "^1.23.0",
    "@tabler/icons-react": "^3.45.0",
    "recharts": "^3.8.0",
    "zod": "^3.23.8",
    "date-fns": "^4.4.0"
  }
}
```

### Python Backend & AI (`requirements.txt`)
```text
fastapi>=0.115.0
uvicorn[standard]>=0.31.0
websockets>=13.1
pydantic>=2.9.2
pydantic-settings>=2.5.2
httpx>=0.27.2
aiohttp>=3.10.5
tenacity>=9.0.0
numpy>=1.26.4
scipy>=1.14.1
pandas>=2.2.3
langgraph>=0.2.28
langchain-core>=0.3.0
supabase>=2.11.0
postgrest>=0.17.0
gotrue>=2.9.0
statsmodels>=0.14.3
scikit-learn>=1.5.2
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
python-dotenv>=1.0.1
pytz>=2024.2
pytest>=8.3.3
pytest-asyncio>=0.24.0
```
