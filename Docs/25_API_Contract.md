# 📡 API Contract & Data Schemas

## RESTful API Specifications, WebSocket Schemas, Pydantic Validation, and Error Handling

**Document ID:** `DOC-API`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** API Engineering Document · Integration Master Reference  
**Maintained By:** Backend Engineering & AI Systems Architecture Team  

---

## 📋 Purpose

This document defines the complete OpenAPI and WebSocket contract provided by the **FastAPI Enterprise Backend Server** (Port 8000), detailing REST endpoints, request/response schemas, role-based authorization headers, real-time WebSocket payloads, and structured error responses.

---

## 🔗 Base Configuration

| Property | Value |
| :--- | :--- |
| **Base URL** | `http://localhost:8000` (Local) / `https://gridflowx.app/api/v1` (Production) |
| **Protocol** | HTTPS / WSS (TLS 1.3) |
| **Content Type** | `application/json` |
| **Authentication** | Bearer JWT Token in `Authorization: Bearer <token>` header |
| **Edge Token** | `DEVICE_WS_TOKEN` / `EDGE_SHARED_SECRET` in WebSocket header |
| **API Version** | v1 (URL path prefix: `/api/v1/`) |

---

## 🧭 Complete REST Endpoint Directory

### 1. Health & System Diagnostics (`backend/api/health_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Root backend service health status |
| `GET` | `/api/v1/health` | Public | Versioned API health diagnostic |
| `GET` | `/api/ai/health` | Public | AI Model Runtime (Ollama Cloud & Local) health status |

### 2. Live & Historical Telemetry (`backend/api/telemetry_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/telemetry/live` | User+ | Retrieve latest 1Hz sensor frame from memory buffer |
| `GET` | `/api/v1/telemetry/history` | Auditor+ | Query time-series telemetry from Supabase |
| `GET` | `/api/v1/telemetry/kpi` | User+ | Get calculated 24-hour microgrid performance KPIs |
| `POST`| `/api/v1/telemetry/buffer` | System | Push raw sensor batch to in-memory ring buffer |

### 3. Relay Protection & Control (`backend/api/relays_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/relays/states` | User+ | Read current 8-channel relay matrix states |
| `POST`| `/api/v1/relays/override` | Operator+ | Apply temporary timed manual relay override |
| `POST`| `/api/v1/relays/recovery` | Admin | Authorize system recovery and reset failsafe latch |
| `POST`| `/api/v1/relays/failsafe/trip` | Operator+ | Trigger immediate emergency stop shutdown |

### 4. Energy Analytics (`backend/api/energy_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/energy/summary` | User+ | Total solar yield, load demand, and battery state |
| `GET` | `/api/v1/energy/analytics` | Auditor+ | Long-term energy efficiency and carbon displacement |

### 5. Edge Microgrid Devices (`backend/api/devices_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/devices` | User+ | List registered microgrid edge controller nodes |
| `GET` | `/api/v1/devices/{device_id}` | User+ | Get device hardware revision and ping latency |
| `POST`| `/api/v1/devices/register` | Admin | Register a new ESP32 controller node |
| `PUT` | `/api/v1/devices/{device_id}/calibration` | Admin | Update ADC divider & ACS712 calibration offsets |

### 6. System Alerts & Rules (`backend/api/alerts_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/alerts` | User+ | List active alarms, incidents, and anomalies |
| `POST`| `/api/v1/alerts/{id}/acknowledge` | Supervisor+ | Acknowledge active alarm with operator notes |
| `GET` | `/api/v1/alerts/rules` | User+ | View threshold alarm rules |
| `POST`| `/api/v1/alerts/rules` | Admin | Create or update threshold alert rules |

### 7. Solar & Load Forecasting (`backend/api/forecasting_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/forecast/solar` | Operator+ | Get 1–48h ahead solar generation prediction |
| `GET` | `/api/v1/forecast/load` | Operator+ | Get 1–48h ahead load consumption prediction |
| `GET` | `/api/v1/forecast/combined`| Operator+ | Get synchronized multi-step generation & load |

### 8. Battery Health & Degradation (`backend/api/battery_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/battery/health` | Operator+ | Fetch Rainflow SoH, SoC, impedance, and temp |
| `POST`| `/api/v1/battery/soh-cycle-analysis` | Operator+ | Run Rainflow cycle counting on historical trace |

### 9. Incipient Fault Detection (`backend/api/fault_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/fault/anomalies` | Operator+ | List detected anomalies (ripple, thermal, bounce) |
| `POST`| `/api/v1/fault/diagnose` | Operator+ | Execute multi-task anomaly diagnostic classification |

### 10. Pareto Energy Optimization (`backend/api/optimization_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST`| `/api/v1/optimization/dispatch` | Supervisor+ | Solve Pareto CMDP and generate optimal schedule |
| `GET` | `/api/v1/optimization/parameters` | User+ | Read current ToU tariff and SoC constraints |
| `PUT` | `/api/v1/optimization/parameters` | Admin | Update optimization weights and cost parameters |

### 11. AI Model Runtime Management (`backend/api/ai_models_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/ai/models` | User+ | List active cloud and local LLM models |
| `POST`| `/api/v1/ai/models/switch` | Admin | Switch active micro/macro models or force fallback |

### 12. Agentic AI & Copilot Gateway (`backend/api/agent_router.py`)

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST`| `/api/v1/agent/chat` | User+ | Multi-turn streaming Copilot chat with tool calls |
| `POST`| `/api/v1/agent/task` | Supervisor+ | Decompose high-level goal into structured plan |
| `GET` | `/api/v1/agent/task/{task_id}`| User+ | Check status of queued agent execution |
| `GET` | `/api/v1/agent/health` | User+ | Multi-agent swarm runtime health status |
| `POST`| `/api/v1/agent/workflow/execute` | Supervisor+ | Execute named workflow (e.g. autonomous_dispatch) |

---

## 📡 WebSocket Protocols (`backend/api/websockets_router.py`)

### 1. `/ws/telemetry` (Edge Ingestion)
- **Protocol:** `ws://` / `wss://`
- **Handshake:** Token query param `?token=DEVICE_WS_TOKEN`
- **Payload Format (1Hz Ingestion):**
```json
{
  "deviceId": "GFX-ESP32-MASTER-01",
  "timestamp": 1727952000,
  "solarVoltageV": 18.2,
  "solarCurrentA": 3.4,
  "solarPowerW": 61.88,
  "batteryVoltageV": 12.8,
  "batteryCurrentA": 1.2,
  "batterySoc": 82.4,
  "batteryTempC": 31.5,
  "batterySoh": 98.2,
  "gridVoltageV": 230.7,
  "gridFrequencyHz": 50.0,
  "gridPowerW": 0.0,
  "totalLoadPowerW": 45.2,
  "relayStates": [true, true, false, true, false, true, false, true],
  "failsafeActive": false
}
```

### 2. `/ws/client` (Dashboard Real-Time Telemetry)
- **Protocol:** `ws://` / `wss://`
- **Broadcast:** 1Hz synchronized JSON telemetry frames to all connected authenticated browser tabs.

---

## ❌ Standard Error Response Format

```json
{
  "error": "INSUFFICIENT_PERMISSIONS",
  "message": "User role 'operator' is not authorized to clear safety latch. Admin role required.",
  "details": {
    "requiredRole": "admin",
    "currentUserRole": "operator"
  },
  "timestamp": "2026-10-03T14:30:00Z"
}
```
