# 🔐 Access Control

## RBAC Policies, API Permissions, Agentic Boundaries, and PostgreSQL RLS Mapping

**Document ID:** `DOC-12`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Security Design Document · Policy Reference  
**Maintained By:** Security Engineering & Systems Governance Team  

---

## 📋 Purpose

This document defines the access control policies for GridFlowX, covering Role-Based Access Control (RBAC), API endpoint permissions on the FastAPI backend, WebSocket connection channels, database security boundaries in Supabase PostgreSQL, and the operational boundaries of the Agentic AI subsystem.

---

## 👥 Role Definitions & Hierarchy

```mermaid
flowchart TD
    subgraph ROLES ["Hierarchical Role Structure"]
        ADMIN["👑 Admin (Level 5)\nFull System Control & Calibration"]
        SUPERVISOR["💼 Supervisor (Level 4)\nAlerts, Recovery, AI Task Approvals"]
        OPERATOR["🔧 Operator (Level 3)\nLive Telemetry & Manual Overrides"]
        AUDITOR["📋 Auditor (Level 2)\nRead-Only Telemetry & Audit Logs"]
        USER["👤 User / Viewer (Level 1)\nPublic Explorer & Basic Status"]
    end
    
    ADMIN -->|"Inherits all"| SUPERVISOR
    SUPERVISOR -->|"Inherits all"| OPERATOR
    OPERATOR -->|"Inherits all"| AUDITOR
    AUDITOR -->|"Inherits all"| USER
```

### Role Specifications

| Role | Hierarchy | Access Level | Primary Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | Level 5 | Full Administration | Device registration, safety setpoint edits, API keys, user management, system recovery |
| **Supervisor** | Level 4 | Operational Supervision | Alert triage & acknowledgment, emergency recovery authorization, AI task approval queue |
| **Operator** | Level 3 | Active Control | Live 1Hz telemetry view, temporary manual relay overrides (30 min), work orders |
| **Auditor** | Level 2 | Read-Only Compliance | Historical telemetry explorer, tamper-evident audit logs query, report export |
| **User** | Level 1 | Public & Viewer | Public microgrid explorer, documentation, ticket submissions |

---

## 🗺️ API & WebSocket Permission Matrix

### REST API Endpoints (FastAPI on Port 8000)

| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| GET | `/health`, `/api/v1/health` | Public | Service health probe |
| GET | `/api/ai/health` | Public, User+ | AI model runtime status |
| GET | `/api/v1/telemetry/live` | User+ | Latest 1Hz sensor telemetry snapshot |
| GET | `/api/v1/telemetry/history` | Auditor+ | Query time-series telemetry records |
| POST | `/api/v1/relays/override` | Operator+ | Temporarily toggle relay channel state |
| POST | `/api/v1/relays/recovery` | Admin | Authorize system recovery from safety latch |
| POST | `/api/v1/relays/failsafe/trip` | Operator+ | Trigger emergency stop shutdown |
| GET | `/api/v1/energy/summary` | User+ | Energy balance and generation stats |
| GET | `/api/v1/devices` | User+ | List connected microgrid edge devices |
| PUT | `/api/v1/devices/{id}/calibration` | Admin | Update sensor calibration coefficients |
| GET | `/api/v1/alerts` | User+ | List system alarms and notifications |
| POST | `/api/v1/alerts/{id}/acknowledge` | Supervisor+ | Acknowledge active alarms |
| GET | `/api/v1/forecast/combined` | Operator+ | Retrieve 1–48h solar and load predictions |
| GET | `/api/v1/battery/health` | Operator+ | Fetch Rainflow SoH and impedance metrics |
| POST | `/api/v1/optimization/dispatch` | Supervisor+ | Execute Pareto multi-objective dispatch |
| POST | `/api/v1/agent/chat` | User+ | Interactive AI Copilot chat (role-gated tools) |
| POST | `/api/v1/agent/task` | Supervisor+ | Enqueue and execute autonomous goal decomposition |

### WebSocket Channel Permissions

| WebSocket Endpoint | Handshake Auth | Allowed Roles | Purpose |
| :--- | :--- | :--- | :--- |
| `/ws/telemetry` | `DEVICE_WS_TOKEN` | ESP32 Edge Nodes Only | Ingest 1Hz sensor stream & receive overrides |
| `/ws/client` | Supabase Bearer JWT | Auditor, Operator, Supervisor, Admin | Stream live 1Hz telemetry to dashboards |

---

## 🤖 AI Agent Boundaries & RBAAC Constraints

The Agentic AI subsystem is constrained by strict role-based agent access controls:
- **Zero Self-Escalation:** The agent inherits the caller's JWT claims. An unauthenticated or operator session cannot trigger admin-only tools (e.g., modifying safety envelopes or clearing emergency latches).
- **Safety Invariant Protection:** Safety limits (such as overtemperature cutoff $85^\circ\text{C}$ and critical load Tier 1 locks) are hardcoded in the failsafe envelope and cannot be modified by the AI model.
- **Human-in-the-Loop (HITL) Requirement:** High-impact actions (e.g., islanding the microgrid or resetting contactors) require supervisor approval via `public.agent_tasks`.
