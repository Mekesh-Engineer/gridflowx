# 🗺️ User Journey Flows

## Persona-Based Interaction Flows, Navigation Patterns, and Agentic AI Copilot Interactions

**Document ID:** `DOC-16`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** UX Design Document · Product Specification Master Reference  
**Maintained By:** UI/UX Architecture & Product Engineering Team  

---

## 📋 Purpose

This document maps the complete user journey flows for each persona across the GridFlowX platform, defining navigation patterns, page transitions, AI Copilot interaction loops, and task completion workflows.

---

## 🗺️ Page Routing & Role Access Matrix

| Route | Page Title | Public | User | Auditor | Operator | Supervisor | Admin |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | Marketing Landing Page | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/explorer` | Public Telemetry Explorer | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/login` | Authentication Gate | ✅ | — | — | — | — | — |
| `/dashboard` | Main Operations Console | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/dashboard/operations`| Live SCADA & Overrides | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| `/dashboard/analytics` | Energy & Carbon Analytics | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/dashboard/digital-twin`| 3D WebGL Digital Twin | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/dashboard/agentic-ai`| Multi-Agent Workflow Planner| ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| `/dashboard/audit` | Tamper-Evident Audit Trail | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/dashboard/reports` | Operational & Compliance Reports | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/dashboard/users` | User & Role Management | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `/dashboard/settings`| Safety Thresholds & Calibration | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🔧 Journey 1: Grid Operator — Daily Monitoring & Relay Override

```mermaid
flowchart TD
    START["🔧 Operator logs in (/login)"] --> DASH["Operations Dashboard (/dashboard)"]
    DASH --> MONITOR["📊 Inspect live 1Hz telemetry\n(Sankey flow, SoC gauge, 3D Twin)"]
    MONITOR --> CHECK_ALERT{"⚠️ System Alert\nReceived?"}
    
    CHECK_ALERT -->|No| ROUTINE["Monitor Solar Yield\n& Battery SoH Trends"]
    ROUTINE --> CHECK_OVERRIDE{"Manual Override\nRequired?"}
    
    CHECK_OVERRIDE -->|No| MONITOR
    CHECK_OVERRIDE -->|Yes| OVERRIDE["Click Relay Toggle\n(Specify Channel & Reason)"]
    OVERRIDE --> API_CALL["POST /api/v1/relays/override"]
    API_CALL --> TIMER["Override Active\n(30-minute countdown)"]
    TIMER --> MONITOR
    
    CHECK_ALERT -->|Yes| TRIAGE["Inspect Alert Severity & Category"]
    TRIAGE -->|Warning| ACK["Acknowledge Alert in Panel"]
    ACK --> MONITOR
    TRIAGE -->|Critical Trip| LOCKOUT["View LATCHED_FAULT Banner\nContact Supervisor"]
```

---

## 💼 Journey 2: System Supervisor — AI Task Approval & Incident Recovery

```mermaid
flowchart TD
    START["💼 Supervisor logs in"] --> DASH["Supervisor Console (/dashboard/supervisor)"]
    DASH --> QUEUE["Inspect Agent Task Queue (/dashboard/agentic-ai)"]
    QUEUE --> REVIEW_TASK{"Pending High-Impact\nAction Proposed?"}
    
    REVIEW_TASK -->|Yes| MODAL["Review Goal Plan & Reasoning\n(Model: GPT-OSS 120B Cloud)"]
    MODAL --> DECISION{"Authorize\nAction?"}
    DECISION -->|Approve| DISPATCH["Execute Action Card\n(Dispatches to Hardware)"]
    DECISION -->|Reject| CANCEL["Reject Task & Log Reason"]
    
    REVIEW_TASK -->|No| CHECK_LATCH{"Emergency Failsafe\nLatch Active?"}
    CHECK_LATCH -->|Yes| INSPECT["Review Root Cause & Telemetry Snapshot"]
    INSPECT --> RECOVER["Authorize Recovery\nPOST /api/v1/relays/recovery"]
    CHECK_LATCH -->|No| DASH
```

---

## 💬 Journey 3: Interactive Copilot Chat Session

1. **User Prompt:** Operator opens floating Copilot and types *"What is causing the DC bus voltage ripple?"*
2. **Intent Classification & RAG:** Query router classifies query as `DIAGNOSTIC_ANALYSIS`, injects live 1Hz telemetry and recent incident history.
3. **Model Generation:** Google Gemma 4 31B Cloud executes `analyze_anomalies()` tool, detects 0.18V ripple due to high load switching on Tier 3.
4. **Interactive Output:** Response streams with live metric badges, cited chart references, and recommended corrective action.
