# 📊 Data Collection, Preprocessing & Agentic Knowledge Pipelines

## Telemetry Streams · Weather Feeds · Conversational Datasets · Vector RAG Pipelines

**Document ID:** `DOC-06`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · Data Engineering Master Reference  
**Maintained By:** Data Systems Engineering & AI Knowledge Architecture Team  

---

## 📋 Purpose & System Scope

This document specifies the unified data architecture feeding the **GridFlowX Agentic AI Platform**. It unifies physical cyber-physical sensor streams, meteorological forecasting feeds, operator conversational interaction logs, event-driven automation logs, and semantically indexed technical knowledge bases into a coherent, high-reliability data ecosystem backed by **Supabase PostgreSQL 15+** and **Ollama Cloud**.

---

## 📡 1. Data Ingestion Architecture Overview

```mermaid
flowchart TD
    subgraph INGESTION ["📥 Multi-Modal Ingestion Streams"]
        S1["📡 ESP32 Sensor Telemetry\n(100Hz edge ADC → 1Hz Stream → Supabase public.telemetry)"]
        S2["🌦️ Meteorological APIs\n(OpenWeatherMap Irradiance & Temp 60-min poll)"]
        S3["💬 Conversational Interaction Stream\n(Natural-Language Queries, Intent Labels, Feedback)"]
        S4["⚡ Automation Execution Traces\n(Trigger Events, Conditions, Retries, Failures)"]
        S5["📚 Microgrid Knowledge Base\n(Equipment Datasheets, SOPs, Grid Compliance Specs)"]
    end

    subgraph PROCESSING ["⚙️ Data Processing & Sanitization Layer"]
        P1["Temporal Windowing & Normalization\n(MinMaxScaler, Cyclical Encoding)"]
        P2["PII Scrubbing & Prompt Injection Filtering"]
        P3["Vector Chunking & Dense Embeddings\n(BGE-small / text-embedding-3-small)"]
    end

    subgraph STORAGE ["💾 Unified Supabase & Vector Storage"]
        DB_RT["FastAPI In-Memory Ring Buffer\n(Live 1Hz State, 60s Sparklines, Circular Buffer)"]
        DB_DOC["Supabase PostgreSQL 15+\n(public.telemetry, public.audit_logs, public.ai_memory)"]
        DB_VEC["Local / Cloud Vector Store\n(RAG Knowledge Base & Incident Trajectories)"]
    end

    S1 & S2 --> P1 --> DB_DOC & DB_RT
    S3 & S4 --> P2 --> DB_DOC
    S5 --> P3 --> DB_VEC
```

---

## 🔌 2. Physical Cyber-Physical Telemetry Stream

### Edge Sensor Transducers & Hardware Specifications

| Parameter | Sensor Transducer | Measurement Range | Edge Resolution | Nominal Interval | Processing Target |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Solar Voltage & Current** | Resistor Divider + ACS712-05B | 0–25V DC, 0–20A DC | 12-bit ADC (±0.8mV) | 100Hz $\rightarrow$ 1s avg | MPPT Tracker & Yield Forecast |
| **BESS Terminal Voltage** | High-Precision Divider | 10–15V DC (LiFePO4) | 12-bit ADC (±1.5mV) | 100Hz $\rightarrow$ 1s avg | Coulomb Counting & OCV SoC |
| **BESS Charge/Discharge Current** | ACS712-20A Hall Effect | -20A to +20A DC | 12-bit ADC (±10mA) | 100Hz $\rightarrow$ 1s avg | Thermal Health & Cycle Counting |
| **Inverter Heatsink Temp** | DS18B20 1-Wire Digital | -55°C to +125°C | 0.0625°C precision | 1 Hz | Failsafe Thermal Cutoff |
| **AC Grid Voltage & Freq** | ZMPT101B Transformer Module | 80–260V AC, 45–65Hz | Analog Peak Detect | 100Hz $\rightarrow$ 1s RMS | Islanding & Sync Verification |
| **DC Bus Voltage Ripple** | Software Sliding Window | 0–2.0V Peak-Peak | Calculated std dev | 10-sample rolling | Capacitor Health Diagnostic |

### Temporal Sliding-Window Formulation for RL & Transformers

The UAEO perception engine requires a continuously maintained temporal observation tensor:

$$\mathbf{X}_{\text{telemetry}} \in \mathbb{R}^{B \times 96 \times 9}$$

Representing 96 discrete steps across a 24-hour lookback window (15-minute downsampled bins):
1. $P_{\text{solar}} \in [0, 100]\text{W}$ normalized via $\frac{P_{\text{solar}}}{P_{\text{max}}}$
2. $P_{\text{load}} \in [0, 60]\text{W}$ normalized via $\frac{P_{\text{load}}}{P_{\text{load\_max}}}$
3. $\text{SoC} \in [0, 100]\%$ normalized via $\frac{\text{SoC}}{100}$
4. $S_{\text{grid}} \in \{0, 1\}$
5. $V_{\text{bus}} \in [0, 15]\text{V}$ normalized via $\frac{V_{\text{bus}} - 10.0}{5.0}$
6. $T_{\text{heatsink}} \in [-20, 125]^\circ\text{C}$ normalized via $\frac{T - 20}{80}$
7. $T_{\text{ambient}} \in [-20, 50]^\circ\text{C}$ normalized via $\frac{T - 10}{40}$
8. $\sigma_{V_{\text{bus}}} \in [0, 2.0]\text{V}$
9. $\sin(2\pi \cdot \frac{t_{\text{hour}}}{24})$ and $\cos(2\pi \cdot \frac{t_{\text{hour}}}{24})$

---

## 💬 3. Conversational & Agentic Interaction Datasets

To train and fine-tune the **Agentic Chat Assistant**, interaction trajectories are collected and structured into supervised instruction formats:

### Schema: Conversational Turn & Reasoning Metadata

```json
{
  "interaction_id": "conv_20261003_9a8f2",
  "session_id": "sess_operator_01",
  "timestamp": "2026-10-03T05:30:00Z",
  "actor": {
    "uid": "usr_ops_441",
    "role": "OPERATOR"
  },
  "user_prompt": "Why was the Tier 3 HVAC load disconnected at 14:15?",
  "sanitized_prompt": "Why was the Tier 3 HVAC load disconnected at 14:15?",
  "intent": "EXPLAIN_DECISION",
  "context_snapshot": {
    "battery_soc": 21.4,
    "solar_yield_w": 12.0,
    "grid_tariff": "ON_PEAK",
    "active_incident_count": 0
  },
  "agent_plan": [
    {"step": 1, "tool": "get_battery_health", "args": {"deviceId": "GFX-ESP32-MASTER-01"}},
    {"step": 2, "tool": "analyze_anomalies", "args": {"deviceId": "GFX-ESP32-MASTER-01"}}
  ],
  "tool_executions": [
    {
      "tool": "get_battery_health",
      "status": "SUCCESS",
      "result": {"batterySoc": 21.4, "batteryTempC": 34.6, "batterySoh": 97.2}
    }
  ],
  "response": {
    "content": "Tier 3 loads were automatically shed at 14:15 because battery SoC fell below 25% during on-peak tariff hours.",
    "category": "INFORMATION",
    "model_used": "gemma4:31b-cloud"
  }
}
```

---

## 📚 4. RAG Knowledge Base Indexing Pipeline

Technical operating documentation, inverter datasheets, and Indian Grid Code compliance rules are preprocessed into semantic embeddings:
- **Chunk Size:** 512 tokens with 64-token overlap.
- **Embedding Model:** Dense 384-dimensional vector embeddings.
- **Hybrid Retrieval:** Dense cosine similarity search combined with BM25 keyword matching and metadata filtering (e.g., equipment category, severity class).
