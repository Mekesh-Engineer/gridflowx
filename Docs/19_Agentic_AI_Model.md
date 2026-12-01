# 🧠 Agentic AI Platform & Model Architecture

## Unified Agentic Energy Orchestrator (UAEO) & Multi-Agent Autonomous Platform
### Chat Assistant · Event-Driven Automation · Deep Perception & Pareto Reinforcement Learning Core

**Document ID:** `DOC-05`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Architecture Document (SAD) · Agentic AI Reference · Industrial Portfolio  
**Maintained By:** AI Systems Architecture & Autonomous Systems Engineering Team  

---

## 📋 Purpose & System Vision

This document details the architectural specification for the **GridFlowX Agentic AI Platform**. It transforms GridFlowX from an analytical energy orchestrator into an integrated, multi-agent cyber-physical intelligence platform. 

The platform unites three specialized agent pillars under a centralized **Agent Orchestration Layer**:
1. **Agentic AI Chat Assistant:** Conversational reasoning engine that interacts with operators in natural language, grounds answers in live 1Hz telemetry and historical data, explains autonomous decisions, and safely executes permitted operations through controlled tools.
2. **Agentic AI Automation System:** Event-driven, visual, and natural-language workflow automation engine that executes multi-step policies (triggers, conditions, AI reasoning, tool execution, and multi-channel alerts) with full retry resiliency and idempotency.
3. **Unified Agentic Energy Orchestrator (UAEO Energy Agent):** Deep-learning and reinforcement-learning physical intelligence core executing real-time multi-task perception (solar forecasting, load forecasting, hardware anomaly detection) and hybrid-action microgrid optimization within a deterministic hardware failsafe envelope.

---

## 🎯 Scope

- **Multi-Agent Orchestration Architecture:** Centralized dispatcher routing tasks between Chat, Automation, Solar, Load, Battery, Fault, and Energy Management Agents using LangGraph 0.2.28.
- **Dual Cloud AI Model Runtime:** Google Gemma 4 31B Cloud (`gemma4:31b-cloud`) for low-latency micro-control and tool calling, paired with GPT-OSS 120B Cloud (`gpt-oss:120b-cloud`) for macro-level Pareto multi-objective optimization, backed by local Ollama (`qwen2.5:3b`) fallback.
- **Agent Tool Registry:** Type-safe, role-gated catalog separating read-only inspection tools from high-impact physical actuation tools.
- **Unified Memory & Context Architecture:** Multi-tier memory model combining short-term conversational windows, episodic system history, vector embeddings, device state buffers, and Supabase persistence (`public.ai_conversations`, `public.ai_messages`, `public.ai_memory`, `public.agent_tasks`).
- **Structured Task Planning & Reasoning Engine:** Deterministic execution pipeline (Intent $\rightarrow$ Planning $\rightarrow$ Tool Call $\rightarrow$ Failsafe Validation $\rightarrow$ Verification $\rightarrow$ Audit).
- **Deep Perception Transformer & RL Decision Core:** Mathematical formulation, PyTorch neural architectures, Kendall multi-task uncertainty loss equations, and Pareto reward formulations.
- **Human-in-the-Loop (HITL) Controls:** Clear isolation between informational insights, recommendations, low-risk automations, and high-risk physical switching requiring supervisor elevation.
- **Deployment Pipelines:** ONNX Runtime inference, Ollama Cloud async integration, and microservice container topology.

---

## 🔗 System Dependencies

| Component / Library | Version | Operational Purpose |
| :--- | :--- | :--- |
| **Ollama Cloud** | v1 API | Primary dual-model cloud inference (`gemma4:31b-cloud`, `gpt-oss:120b-cloud`) |
| **Ollama Engine (Local)** | 0.3+ | Local fallback execution engine running `qwen2.5:3b` |
| **LangGraph / LangChain Core** | 0.2.28 / 0.3.0 | State-graph orchestration, cyclic reasoning, and schema validation |
| **PyTorch & ONNX Runtime** | 2.4+ / 1.19+ | Multi-task perception transformer and low-latency CPU inference (< 35ms) |
| **Stable-Baselines3 / Gymnasium** | 2.3+ | PPO/SAC reinforcement learning policy baselines and simulation environment |
| **FastAPI** | 0.115+ | High-throughput async REST and WebSocket agent gateway (Port 8000) |
| **Supabase Cloud / PostgreSQL** | 15+ (`supabase-js` 2.117+) | Relational persistence (`ai_conversations`, `ai_messages`, `ai_memory`, `agent_tasks`) |
| **Pydantic & Pydantic-Settings** | 2.9+ / 2.5+ | Schema validation, type-safe settings, and tool parameter enforcement |

---

## 🏛️ High-Level Multi-Agent Architecture

```mermaid
flowchart TD
    subgraph USERS ["👥 Operational Actors"]
        U1["Plant Operator (Web / Mobile)"]
        U2["System Supervisor"]
        U3["Hardware Sensor Mesh (ESP32)"]
    end

    subgraph INTERFACE ["🖥️ Agentic AI Workspace"]
        UI_CHAT["Agentic Chat Assistant UI"]
        UI_BUILDER["Visual & NL Automation Builder"]
        UI_OPS["Live SCADA Operations Console"]
        UI_TWIN["3D Digital Twin Visualizer"]
    end

    subgraph ORCHESTRATION ["🧠 Central Agent Orchestration Layer (LangGraph)"]
        ROUTER["Task Router & Intent Classifier"]
        PLANNER["Structured Task Planner & Goal Decomposer"]
        CONTEXT_MGR["Unified Context & Memory Manager"]
    end

    subgraph AGENTS ["🤖 Specialized Agent Swarm"]
        CHAT_AGENT["💬 ProductionChatAssistant\n(NLU, RAG, Tool Caller)"]
        AUTO_AGENT["⚡ ProductionAutomationEngine\n(Triggers, Schedules, Multi-Step)"]
        SOLAR_AGENT["☀️ SolarForecastingAgent\n(1-48h Irradiance & Yield)"]
        LOAD_AGENT["📈 LoadDemandForecastingAgent\n(1-48h Consumption Forecast)"]
        BATT_AGENT["🔋 BatteryHealthMonitoringAgent\n(Rainflow SoH & Impedance)"]
        FAULT_AGENT["🚨 FaultDetectionAgent\n(Anomaly Classification & Diagnostics)"]
        ENERGY_AGENT["⚡ EnergyManagementAgent\n(Pareto Multi-Objective Dispatch)"]
    end

    subgraph REGISTRY ["🛠️ Controlled Agent Tool Registry"]
        direction TB
        subgraph READ_TOOLS ["🔍 Read-Only Inspection Tools"]
            T_TEL["get_telemetry()"]
            T_DEV["get_device_status()"]
            T_BAT["get_battery_health()"]
            T_FC["get_forecasts()"]
            T_ANOM["analyze_anomalies()"]
            T_REP["generate_report()"]
        end
        subgraph ACTION_TOOLS ["⚡ Physical Action & Control Tools"]
            T_RELAY["control_relay()"]
            T_BAT_SET["set_battery_parameters()"]
            T_ESTOP["trigger_emergency_stop()"]
            T_NOTIF["send_notification()"]
            T_DISP["apply_energy_dispatch()"]
        end
    end

    subgraph SAFETY ["🛡️ Cyber-Physical Safety & Governance Layer"]
        FAILSAFE["Hard Failsafe Envelope (IEC 62109)"]
        HITL["Human Approval Gatekeeper (Role Gated)"]
        AUDIT["Immutable Audit Logger (public.audit_logs)"]
    end

    subgraph PHYSICAL ["⚡ Physical Microgrid Hardware"]
        ESP32["ESP32 Microcontroller (Core 0 / Core 1)"]
        RELAYS["8-Channel Contactor Matrix"]
        BESS["LiFePO4 BESS Battery & Inverter"]
    end

    USERS --> INTERFACE
    INTERFACE --> ORCHESTRATION
    ROUTER --> CHAT_AGENT & AUTO_AGENT & SOLAR_AGENT & LOAD_AGENT & BATT_AGENT & FAULT_AGENT & ENERGY_AGENT
    CONTEXT_MGR <--> CHAT_AGENT & AUTO_AGENT & SOLAR_AGENT & LOAD_AGENT & BATT_AGENT & FAULT_AGENT & ENERGY_AGENT

    CHAT_AGENT & AUTO_AGENT & ENERGY_AGENT --> REGISTRY
    REGISTRY --> SAFETY
    SAFETY --> PHYSICAL
    SAFETY --> AUDIT
    PHYSICAL -.->|"1Hz Telemetry Stream"| CONTEXT_MGR
```

---

## 🤖 Dual Cloud Model Runtime & Dynamic Routing

GridFlowX employs a dual-tier model hierarchy to balance interactive token generation latency with multi-objective mathematical reasoning:

```mermaid
flowchart TD
    PROMPT["User Query / Optimization Event"] --> INTENT{"Intent & Complexity Evaluator"}
    
    INTENT -->|Interactive Chat / Fast Tool Selection / Real-Time Status| MICRO["Google Gemma 4 31B Cloud\n(gemma4:31b-cloud)\n• Latency: < 250ms\n• Fast Tool Parsing\n• Grounded Responses"]
    
    INTENT -->|Multi-Constraint Optimization / Deep Diagnostics / Planning| MACRO["GPT-OSS 120B Cloud\n(gpt-oss:120b-cloud)\n• Latency: 1.2 - 3.5s\n• Pareto CMDP Solver\n• High-Complexity Root-Cause Analysis"]
    
    MICRO -.->|Network Outage / Rate Limit| LOCAL["Local Ollama Engine\n(qwen2.5:3b)\n• Offline Self-Hosted Engine"]
    MACRO -.->|Timeout > 2500ms| MICRO
    LOCAL -.->|Engine Offline| HEURISTIC["Analytical Physics Rule Engine\n(Deterministic Fallback)"]
```

### Model Runtime Configuration Settings

```python
# Bindings in agentic-ai/config/settings.py
MODEL_MICRO_FAST = "gemma4:31b-cloud"         # Primary micro-control & tool caller
MODEL_MACRO_REASONING = "gpt-oss:120b-cloud"  # Primary Pareto reasoning & diagnostics
OLLAMA_FALLBACK_CANDIDATES = [
    "gemma4:31b-cloud",
    "gpt-oss:120b-cloud",
    "qwen2.5:3b",
    "qwen2.5:latest",
    "qwen2.5:7b",
]
AI_INFERENCE_TIMEOUT_MS = 2500
AI_MICRO_MAX_TOKENS = 1024
AI_MACRO_MAX_TOKENS = 4096
AI_FALLBACK_ON_ERROR = True
```

---

## 💬 1. Agentic AI Chat Assistant Architecture

The **Agentic AI Chat Assistant** is a specialized, conversational intelligence system embedded in the GridFlowX dashboard. Unlike generic chatbots, it is strictly grounded in real-time operational state and bounded by industrial security controls.

### Core Capabilities
- **Real-Time Context Grounding:** Queries live 1Hz telemetry, battery impedance, solar forecasts, and breaker positions directly from backend services rather than hallucinating answers.
- **Explainable Autonomous Decisions:** Deconstructs complex optimization choices made by the UAEO Energy Agent (e.g., explaining why Tier 3 loads were shed during peak tariffs).
- **Approved Tool Invocation:** Executes sanctioned tools (e.g., generating diagnostic reports, querying incident logs, or initiating guided relay switching).
- **Conversational Memory:** Maintains multi-turn context, resolves referential pronouns (e.g., *"What is its current temperature?"* referring to BESS), and remembers operator preferences within the session.
- **Three-Tier Action Separation:** Explicitly categorizes every response into:
  1. `INFORMATION`: Factual telemetry metrics, device metadata, historical charts.
  2. `RECOMMENDATION`: Suggested operational adjustments requiring human evaluation.
  3. `ACTION`: Concrete tool execution request requiring role authorization and confirmation.

### Chat Reasoning State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: Awaiting User Message
    Idle --> IntentClassification: User Submits Query
    IntentClassification --> ContextRetrieval: Identified Query Intent
    ContextRetrieval --> TaskPlanning: Telemetry + RAG Context Bound
    TaskPlanning --> ToolSelection: Needs Live Data / Actions
    TaskPlanning --> DirectSynthesis: Conceptual / Educational Query
    
    ToolSelection --> SecurityVerification: Tool Identified
    SecurityVerification --> ReadExecution: Read-Only Tool
    SecurityVerification --> AuthorizationGate: Physical Actuation Tool
    
    AuthorizationGate --> HITLModal: Supervisor Confirmation Required
    AuthorizationGate --> AccessDenied: Insufficient RBAC Claims
    
    HITLModal --> ActionExecution: User Confirmed
    HITLModal --> ActionAborted: User Cancelled / Timeout
    
    ReadExecution --> ResultAssembly: Tool Returned Data
    ActionExecution --> ResultAssembly: Actuation Verified via ESP32 ACK
    
    ResultAssembly --> ResponseSynthesis: Format Rationale & Metrics
    DirectSynthesis --> ResponseSynthesis
    AccessDenied --> ResponseSynthesis
    ActionAborted --> ResponseSynthesis
    
    ResponseSynthesis --> StreamingOutput: Stream SSE Markdown to UI
    StreamingOutput --> AuditLog: Append to public.ai_messages & audit_logs
    AuditLog --> Idle
```

---

## 🔬 2. Deep Perception & Forecasting Transformer Architecture

```mermaid
flowchart TD
    subgraph INPUT ["Input Sliding Window Tensor (96 timesteps × 9 features)"]
        IN_TENSOR["X ∈ ℝ^(B × 96 × 9)\n[P_solar, P_load, SoC, S_grid, V_bus, T_heatsink, T_amb, σ_V, time_emb]"]
    end

    subgraph ENCODER ["Transformer Temporal Encoder"]
        PROJ["Linear Input Projection\n(9 → 128 d_model)"]
        POS["Learnable Sinusoidal Positional Encoding"]
        BLOCK1["Transformer Encoder Layer 1\n(8 Multi-Head Attention, 512 FFN)"]
        BLOCK2["Transformer Encoder Layer 2\n(8 Multi-Head Attention, 512 FFN)"]
        BLOCK3["Transformer Encoder Layer 3\n(8 Multi-Head Attention, 512 FFN)"]
        BLOCK4["Transformer Encoder Layer 4\n(8 Multi-Head Attention, 512 FFN)"]
        POOL["Temporal Attention Pooling Layer"]
        
        IN_TENSOR --> PROJ --> POS --> BLOCK1 --> BLOCK2 --> BLOCK3 --> BLOCK4 --> POOL
    end

    subgraph HEADS ["Multi-Task Output Prediction Heads"]
        H_SOLAR["Head 1: Solar Forecast Head\n(Linear 128 → 4 steps: 1h ahead PV Yield)"]
        H_LOAD["Head 2: Load Demand Forecast Head\n(Linear 128 → 4 steps: 1h ahead Load Power)"]
        H_ANOM["Head 3: Hardware Anomaly Head\n(Linear 128 → 5 classes Sigmoid Probabilities)"]
        
        POOL --> H_SOLAR & H_LOAD & H_ANOM
    end

    subgraph OUTPUTS ["Inference Outputs"]
        OUT_SOLAR["P̂_solar(t+1..t+4) ± σ_solar"]
        OUT_LOAD["P̂_load(t+1..t+4) ± σ_load"]
        OUT_ANOM["[p_overheat, p_bounce, p_ripple, p_mppt_fail, p_soh_drop]"]
        
        H_SOLAR --> OUT_SOLAR
        H_LOAD --> OUT_LOAD
        H_ANOM --> OUT_ANOM
    end
```

### Multi-Task Uncertainty Loss Formulation

$$\mathcal{L}_{\text{multi-task}} = \frac{1}{2\sigma_{\text{solar}}^2} \mathcal{L}_{\text{solar}} + \frac{1}{2\sigma_{\text{load}}^2} \mathcal{L}_{\text{load}} + \frac{1}{\sigma_{\text{anomaly}}^2} \mathcal{L}_{\text{anomaly}} + \sum_{k \in \{\text{solar}, \text{load}, \text{anomaly}\}} \log \sigma_k$$

Where $\sigma_k$ are learnable homoscedastic uncertainty parameters that automatically balance regression loss magnitudes against binary classification loss magnitudes.

---

## ⚡ 3. Pareto Multi-Objective Reinforcement Learning Decision Core

The decision core formulates microgrid energy routing as a constrained Markov Decision Process (CMDP) evaluated over a rolling 24-step optimization horizon:

$$\min_{\pi} \mathcal{J}(\pi) = \mathbb{E}\left[ \sum_{t=0}^{H} \gamma^t \Big( w_1 f_1(t) + w_2 f_2(t) + w_3 f_3(t) + \Psi(s_t, a_t) \Big) \right]$$

### Cost Functions
1. **Grid Import Energy Cost ($f_1$):**
   $$f_1(t) = C_{\text{grid}}(t) \cdot P_{\text{grid}}(t) \cdot \Delta t$$
2. **Battery Degradation Monetary Penalty ($f_2$):**
   $$f_2(t) = C_{\text{bat,capital}} \cdot \Delta \text{SoH}(t)$$
   where $\Delta \text{SoH}(t)$ is computed in real time from the Rainflow-Arrhenius electro-thermal model:
   $$\Delta \text{SoH} = \sum_{k=1}^{K} \alpha \cdot (\text{DoD}_k)^\beta \cdot \exp\left[ \frac{E_a}{R}\left(\frac{1}{T_{\text{ref}}} - \frac{1}{T_k}\right) \right] \cdot \exp\left[ k_{\text{SoC}}(\overline{\text{SoC}}_k - \text{SoC}_{\text{ref}}) \right]$$
3. **Load Discomfort Penalty ($f_3$):**
   $$f_3(t) = \sum_{i=1}^{3} \lambda_i \cdot P_{\text{shed}, i}(t) \cdot \Delta t, \quad (\lambda_1 = 100.0, \lambda_2 = 10.0, \lambda_3 = 1.0)$$
4. **Hard Failsafe Penalty Barrier ($\Psi$):**
   $$\Psi(s_t, a_t) = \begin{cases} +\infty, & \text{if } I_{\text{bus}} > 20\text{A} \text{ or } T_{\text{bat}} > 48^\circ\text{C} \text{ or } \text{SoC} < 10\% \\ 0, & \text{otherwise} \end{cases}$$

---

## 🛡️ 4. Controlled Agent Tool Registry & Failsafe Interlocks

Every tool available to the multi-agent system is strongly typed, role-gated, and evaluated through the failsafe validator:

| Tool Identifier | Access Role | Target Layer | Failsafe Verification |
| :--- | :--- | :--- | :--- |
| `get_telemetry` | `user`+ | FastAPI / Supabase | None (Read-Only) |
| `get_battery_health` | `operator`+ | BatteryHealthService | None (Read-Only) |
| `get_forecasts` | `operator`+ | ForecastService | None (Read-Only) |
| `analyze_anomalies` | `operator`+ | AnomalyDetectionService | None (Read-Only) |
| `generate_report` | `auditor`+ | Supabase Storage | None (Read-Only Document Gen) |
| `control_relay` | `operator`+ | ESP32 /ws/telemetry | **Enforces Minimum Dwell Time & Interlocks** |
| `set_battery_parameters` | `supervisor`+ | OptimizationService | **Validates SoC Floor $\ge 15\%$** |
| `trigger_emergency_stop`| `operator`+ | ESP32 Hardware ISR | **Unconditional Execution & Audit Log** |
| `apply_energy_dispatch` | `supervisor`+ | EnergyManagementAgent | **Validates Complete Failsafe Envelope** |

---

## 🧠 5. Multi-Agent Workflows & State Graph (LangGraph)

The platform runs 4 authoritative workflows defined in `agentic-ai/workflows/`:
1. `AutonomousDispatchWorkflow` (`autonomous_dispatch.py`): Performs rolling 15-minute generation and demand balancing.
2. `EmergencyResponseWorkflow` (`emergency_response.py`): Executes sub-second fault triage, automated branch isolation, and alarm broadcasting.
3. `EnergyOptimizationWorkflow` (`energy_optimization.py`): Solves Pareto multi-objective dispatch for dynamic time-of-use tariffs.
4. `PredictivePlanningWorkflow` (`predictive_planning.py`): Executes day-ahead battery pre-charging and load scheduling plans.
