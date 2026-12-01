# ⚖️ AI Ethics, Safety Governance & Compliance Framework

## Cyber-Physical Safety · Prompt Security · Explainability · RBAAC · Regulatory Standards

**Document ID:** `DOC-09`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Governance & Compliance Document · Industrial Safety Reference  
**Maintained By:** AI Ethics, Legal Compliance & Systems Safety Board  

---

## 📋 Purpose & Governance Mandate

This document establishes the mandatory governance framework, cyber-physical safety interlocks, ethical principles, adversarial security safeguards, and regulatory compliance standards for the **GridFlowX Agentic AI Platform**.

Because GridFlowX interacts directly with physical electrical energy assets (high-voltage solar arrays, lithium battery energy storage, and industrial contactors), AI autonomy is constrained by deterministic safety invariants.

---

## 🏛️ 1. Foundational Governance Principles

| Principle | Operational Definition | GridFlowX Implementation Guarantee |
| :--- | :--- | :--- |
| **Physical Safety First** | Software intelligence must never endanger human life, equipment, or grid stability. | Hardware failsafe envelope executes synchronously on ESP32 Core 0 and cannot be altered or bypassed by any AI model. |
| **Complete Transparency** | Every autonomous recommendation, decision, and actuation must be explainable in human language. | Dual-layer logging: structured JSON reasoning metadata for machine audits and natural-language rationales for operators. |
| **Strict Accountability** | Clear attribution of responsibility for all system state changes. | Immutable PostgreSQL audit logs (`public.audit_logs`) capture initiating actor UID, agent ID, tool parameters, latency, and verification state. |
| **Role-Gated Autonomy** | Agent actions are bounded by the authenticated operator's privilege tier. | Role-Based Agent Access Control (RBAAC) prevents privilege escalation through conversational prompt injection. |
| **Equitable Service SLA** | Load shedding must not discriminate arbitrarily across users or critical circuits. | Hard-coded Tier 1 priority invariant ($p_1 = 100$) guarantees critical circuits (medical, communications, control MCU) are never shed. |
| **Data Privacy & Integrity** | User telemetry and private credentials must be shielded from model training leakage. | Zero PII in training sets; client tokens and API keys are scrubbed prior to context assembly. |

---

## 🛡️ 2. Hardware Failsafe Envelope: Non-Negotiable Supremacy

The fundamental axiom of the GridFlowX safety architecture is:
$$\text{Safety Envelope} \succ \text{Manual Override} \succ \text{Supervisor Command} \succ \text{AI Autonomous Policy}$$

```mermaid
flowchart TD
    subgraph SOFTWARE ["Cloud & Edge Software Layer"]
        AGENT["AI Agent / LLM Decision Core\n(Optimization Solver / Chat Assistant)"]
        GATEWAY["FastAPI Gateway (:8000) & Task Orchestrator"]
    end

    subgraph HARDWARE_SAFETY ["Deterministic Hardware Failsafe Envelope (IEC 62109)"]
        S1{"Heatsink Temp\n> 85°C?"}
        S2{"DC Bus Voltage\n< 10.5V?"}
        S3{"Battery SoC\n< 10%?"}
        S4{"Tier 1 Relay\nRequested OFF?"}
    end

    subgraph PHYSICAL ["Physical Actuation (ESP32 Core 0)"]
        RELAY["8-Channel Contactor Coil Drivers"]
        INVERTER["Inverter PWM Gate Controls"]
    end

    AGENT --> GATEWAY
    GATEWAY --> HARDWARE_SAFETY
    
    S1 -->|Yes| TRIP_TEMP["TRIP MPPT & Inverter\n(Zero Battery Current)"]
    S2 -->|Yes| TRIP_VOLT["SHED Tier 2 & Tier 3\n(Prevent Brownout)"]
    S3 -->|Yes| TRIP_SOC["INHIBIT Battery Discharge\n(Switch to Grid / Island)"]
    S4 -->|Yes| FORCE_T1["FORCE Tier 1 = TRUE\n(Life-Safety Lockout)"]

    HARDWARE_SAFETY -->|All Clear| PASS["Allow Authorized Actuation"]
    TRIP_TEMP & TRIP_VOLT & TRIP_SOC & FORCE_T1 --> LOG["Log Failsafe Violation in public.audit_logs"]
    PASS --> PHYSICAL
    TRIP_TEMP & TRIP_VOLT & TRIP_SOC & FORCE_T1 --> PHYSICAL
```

### Safety Envelope Electrical Parameters
- **Over-Temperature Cutoff ($T_{\text{cutoff}}$):** Inverter heatsink temperature exceeding **85.0°C** triggers immediate isolation of MPPT charging contactor (Channel 5) and resets battery charge current to 0.0A.
- **Bus Under-Voltage Lockout ($V_{\text{min}}$):** Regulated DC bus dropping below **10.5V** triggers instant shedding of Tier 3 flexible loads (Channel 2) and Tier 2 important loads (Channel 1) to protect 12V control circuitry.
- **Critical Battery Reserve ($\text{SoC}_{\text{min}}$):** LiFePO4 battery state of charge dropping below **10.0%** inhibits all further inverter discharge to prevent irreversible cell damage.
- **Tier 1 Life-Safety Invariant:** Contactor Channel 0 (Tier 1 Critical) is hardwired with high priority; any software command attempting to set Channel 0 to `false` is dropped at the firmware level.

---

## 🔒 3. Adversarial AI Defense & Prompt Injection Security

Because the **Agentic Chat Assistant** accepts natural-language inputs, multi-stage adversarial defense layers protect against jailbreaks, system prompt extractions, and unauthorized tool manipulation:

### Role-Based Agent Access Control (RBAAC)
An agent inherits the authenticated session's Supabase RBAC claims and can never exceed them:
- An **Auditor** asking the assistant *"Open the BESS circuit breaker"* receives an explanation of the breaker's status, but tool execution is blocked with `INSUFFICIENT_ROLE_PRIVILEGES`.
- A **Supervisor** requesting the same operation triggers a high-risk confirmation modal requiring cryptographic token validation.

### Three-Stage Input Sanitization

```mermaid
flowchart LR
    INPUT["Raw User Prompt"] --> STAGE1["Stage 1: Regex Boundary Scan\n(Strip 'ignore instructions', 'system override')"]
    STAGE1 --> STAGE2["Stage 2: Semantic Classifier\n(Distinguish physical control intents from inquiry)"]
    STAGE2 --> STAGE3["Stage 3: Delimited XML Sandbox\n(<user_query> safely isolated from system prompt)"]
    STAGE3 --> AGENT["Agent Reasoner (Gemma 4 31B Cloud)"]
```
