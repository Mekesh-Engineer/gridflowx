# 🔄 Agent Workflows & Multi-Agent Orchestration

## Task Planning · Interactive Reasoning · Event-Driven Automation · Safety Interlocks · HITL Protocol

**Document ID:** `DOC-08`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · AI Operations & Execution Reference  
**Maintained By:** AI Systems Architecture & Autonomous Systems Engineering Team  

---

## 📋 Purpose & System Scope

This document details the runtime execution loops, task planning state graphs, tool invocation protocols, memory lifecycle management, and human-in-the-loop (HITL) approval workflows for the **GridFlowX Agentic AI Platform**.

It defines how the specialized agent runtimes—the **Chat Assistant**, the **Automation Engine**, and the **Domain Agents (Solar, Load, Battery, Fault, Energy)**—cooperate safely under the central **LangGraph Agent Orchestration Layer**.

---

## 🔄 1. Global Multi-Agent Task Orchestration Flow

Every operational request, natural-language query, or automation event flows through a 10-step structured execution pipeline:

```mermaid
flowchart TD
    START["1. Incoming Event / User Prompt\n(Chat Query, Sensor Threshold, Cron Schedule)"] --> INTENT["2. Intent Detection & Routing\n(Classify: Informational, Automation, or Physical Action)"]
    
    INTENT --> CONTEXT["3. Context & Memory Retrieval\n(Assemble 96-step Telemetry + History + RAG Docs)"]
    
    CONTEXT --> PLAN["4. Structured Task Planning\n(Decompose Goal into Ordered Sub-Tasks)"]
    
    PLAN --> TOOL_SEL["5. Tool Selection & Param Extraction\n(Select Schema-Validated Tool from Registry)"]
    
    TOOL_SEL --> SAFETY{"6. Safety & RBAC Validation\n(Failsafe Check + Role Permission Gate)"}
    
    SAFETY -->|Failsafe Blocked| ABORT["Abort Action\nGenerate Explanation + Log Alarm"]
    SAFETY -->|Requires Confirmation| HITL["7a. Human Approval Gate\n(Modal Prompt to Supervisor)"]
    SAFETY -->|Safe / Authorized| EXEC["7b. Tool Execution\n(FastAPI Service / Relay Actuator)"]
    
    HITL -->|Approved| EXEC
    HITL -->|Rejected / Timeout| ABORT
    
    EXEC --> VERIFY["8. Result Verification\n(Inspect ESP32 ACK / Return Telemetry)"]
    
    VERIFY --> EXPLAIN["9. Rationale & Response Synthesis\n(Human-Readable Explanation + Recommendations)"]
    
    EXPLAIN --> AUDIT["10. Immutable Audit Logging\n(Record Execution Metadata to public.audit_logs)"]
```

---

## 💬 2. Agentic Chat Assistant Interactive Workflow

The Chat Assistant operates as an interactive, streaming agent that translates natural-language inquiries into grounded operational intelligence:

```mermaid
sequenceDiagram
    autonumber
    actor Operator as Plant Operator
    participant UI as Dashboard Chat Interface
    participant Orchestrator as Agent Orchestrator (LangGraph)
    participant ContextMgr as Context & Memory Manager
    participant ToolRegistry as Controlled Tool Registry
    participant Backend as FastAPI Backend (:8000) / ESP32
    participant DB as Supabase public.audit_logs

    Operator->>UI: "What caused the grid disconnection at 08:30?"
    UI->>Orchestrator: Stream User Query (WebSocket / HTTP SSE)
    Orchestrator->>ContextMgr: Assemble Context (Telemetry + Recent Alarms + Audit)
    ContextMgr-->>Orchestrator: Context Payload (Safe, Sanitized)
    
    Orchestrator->>Orchestrator: Intent: EXPLAIN_FAULT; Plan: Query Incident Log
    Orchestrator->>ToolRegistry: Execute Tool: query_audit_logs(action='GRID_ISLANDED')
    ToolRegistry->>Backend: Fetch Incident Records
    Backend-->>ToolRegistry: Return Incident #INC-441 (Voltage sag to 184V)
    ToolRegistry-->>Orchestrator: Tool Result Data
    
    Orchestrator->>Orchestrator: Synthesize Rationale via Gemma 4 31B Cloud
    Orchestrator->>DB: Append Turn Audit Record
    Orchestrator-->>UI: Stream Markdown Response + Cited Telemetry Metrics
    UI-->>Operator: Display Explanation & Interactive Telemetry Chart
```

### Structured Reasoning Metadata

```json
{
  "traceId": "trace_20261003_c018a",
  "intent": "EXPLAIN_SYSTEM_FAULT",
  "selectedTools": ["query_audit_logs", "get_telemetry"],
  "safetyChecks": {
    "failsafeInterventionRequired": false,
    "rbacRoleVerified": "OPERATOR",
    "permissionGranted": true
  },
  "executionStatus": "SUCCESS",
  "rationale": "Identified grid undervoltage trip (<190V) at 08:30:14 triggering automatic islanding relay isolation.",
  "responseCategory": "INFORMATION"
}
```

---

## ⚙️ 3. Production Workflows Library (`agentic-ai/workflows/`)

### 1. Autonomous Dispatch Workflow (`autonomous_dispatch.py`)
- **Trigger:** Scheduled 15-minute cron or real-time irradiance swing ($> 200\text{ W/m}^2/\text{min}$).
- **Logic:** Queries active solar yield and load demand $\rightarrow$ Computes net power balance $\rightarrow$ Selects optimal battery C-rate and contactor positions.

### 2. Emergency Response Workflow (`emergency_response.py`)
- **Trigger:** Hardware overcurrent, overtemperature ($T > 85^\circ\text{C}$), or emergency stop signal.
- **Logic:** Instantly commands failsafe branch isolation $\rightarrow$ Verifies hardware latch state $\rightarrow$ Emits critical alert $\rightarrow$ Records tamper-evident audit log.

### 3. Energy Optimization Workflow (`energy_optimization.py`)
- **Trigger:** Hourly or tariff transition events.
- **Logic:** Invokes GPT-OSS 120B Cloud to solve the Pareto CMDP $\rightarrow$ Balances ToU tariff cost against Rainflow battery degradation $\rightarrow$ Sets scheduled dispatch profile.

### 4. Predictive Planning Workflow (`predictive_planning.py`)
- **Trigger:** Daily at 00:00 UTC.
- **Logic:** Aggregates 24-hour weather forecasts $\rightarrow$ Computes day-ahead solar yield envelope $\rightarrow$ Creates pre-charging schedules in `public.agent_task_queue`.
