# 🎓 Model Training, Alignment & Agent Fine-Tuning

## Multi-Task Perception · RL Policy Optimization · LLM Instruction Alignment · Agent Evaluation

**Document ID:** `DOC-07`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · ML & Agentic Engineering Reference  
**Maintained By:** AI Systems Architecture & Model Training Team  

---

## 📋 Purpose & System Scope

This document specifies the complete training, alignment, and evaluation pipelines across the **GridFlowX Agentic AI Platform**. It encompasses:
1. **Perception Transformer Training:** Supervised multi-task optimization for solar forecasting, load prediction, and component anomaly classification with homoscedastic uncertainty weighting.
2. **Reinforcement Learning Policy Optimization:** Actor-Critic training with Proximal Policy Optimization (PPO) over a simulated microgrid environment.
3. **Conversational Agent Alignment:** Aligning the Ollama Cloud Dual-Model runtime (`gemma4:31b-cloud` and `gpt-oss:120b-cloud`) for real-time telemetry reasoning, tool invocation fidelity, and strict safety adherence.
4. **Agentic Evaluation Harness:** Benchmarking task completion, tool precision, safety violation rates, and inference latencies via `agentic-ai/evaluation/eval_harness.py`.

---

## 📐 1. End-to-End Training & Alignment Pipeline

```mermaid
flowchart TD
    subgraph PHASE1 ["Phase 1: Deep Perception Training"]
        D1["90+ Days Telemetry Data\n(17,000+ sliding windows)"] --> TRAIN_P["Multi-Task Perception Transformer"]
        TRAIN_P --> LOSS_MT["Kendall Uncertainty Loss\n(Solar MSE + Load MSE + BCE Anomaly)"]
        LOSS_MT --> CKPT_P["perception_transformer.pt"]
    end

    subgraph PHASE2 ["Phase 2: RL Microgrid Policy Training"]
        CKPT_P --> SIM_ENV["High-Fidelity Microgrid Sim\n(Gymnasium / PyPSA)"]
        SIM_ENV --> PPO["Actor-Critic PPO Training\n(1,000,000 timesteps)"]
        PPO --> REWARD["Composite Reward Function\n(Cost + BESS Health + SLA + Safety)"]
        REWARD --> CKPT_RL["decision_ppo_core.pt"]
    end

    subgraph PHASE3 ["Phase 3: Agentic LLM Instruction Alignment"]
        CONV_DATA["Energy Domain SFT Dataset\n(Telemetry Q&A, Tool Call Trajectories)"] --> LORA["Instruction Tuning & Function Calling\n(Gemma 4 31B & GPT-OSS 120B)"]
        LORA --> DPO["Direct Preference Optimization\n(Penalize Unsafe Tool Use & Hallucinations)"]
        DPO --> CKPT_AGENT["Ollama Cloud Model Deployments"]
    end

    subgraph PHASE4 ["Phase 4: Multi-Agent System Evaluation"]
        CKPT_P & CKPT_RL & CKPT_AGENT --> BENCH["Agentic Evaluation Suite (eval_harness.py)\n(Tool Precision, Safety Compliance, Latency)"]
        BENCH --> ONNX_EXP["ONNX & Cloud Gateway Export\nProduction Deployment"]
    end

    style PHASE1 fill:#e8f4fd,stroke:#3498db,stroke-width:2px
    style PHASE2 fill:#e8f8f5,stroke:#1abc9c,stroke-width:2px
    style PHASE3 fill:#fef9e7,stroke:#f1c40f,stroke-width:2px
    style PHASE4 fill:#f5eef8,stroke:#9b59b6,stroke-width:2px
```

---

## 📊 2. Perception Transformer: Supervised Multi-Task Optimization

### Uncertainty-Weighted Multi-Task Loss Formulation

$$\mathcal{L}_{\text{multi-task}} = \frac{1}{2\sigma_{\text{solar}}^2} \mathcal{L}_{\text{solar}} + \frac{1}{2\sigma_{\text{load}}^2} \mathcal{L}_{\text{load}} + \frac{1}{\sigma_{\text{anomaly}}^2} \mathcal{L}_{\text{anomaly}} + \sum_{k \in \{\text{solar}, \text{load}, \text{anomaly}\}} \log \sigma_k$$

Where:
- $\mathcal{L}_{\text{solar}} = \frac{1}{H} \sum_{t=1}^{H} (y_{t}^{\text{solar}} - \hat{y}_{t}^{\text{solar}})^2$ (Mean Squared Error)
- $\mathcal{L}_{\text{load}} = \frac{1}{H} \sum_{t=1}^{H} (y_{t}^{\text{load}} - \hat{y}_{t}^{\text{load}})^2$ (Mean Squared Error)
- $\mathcal{L}_{\text{anomaly}} = -\sum_{c=1}^{5} \left[ y_c \log(\hat{y}_c) + (1 - y_c)\log(1 - \hat{y}_c) \right]$ (Binary Cross Entropy)

```python
import torch
import torch.nn as nn

class MultiTaskLoss(nn.Module):
    def __init__(self):
        super().__init__()
        # Learnable log-variance parameters (homoscedastic uncertainty)
        self.log_var_solar = nn.Parameter(torch.zeros(1))
        self.log_var_load = nn.Parameter(torch.zeros(1))
        self.log_var_anomaly = nn.Parameter(torch.zeros(1))

        self.mse = nn.MSELoss()
        self.bce = nn.BCELoss()

    def forward(self, pred_solar, true_solar, pred_load, true_load, pred_anomaly, true_anomaly):
        loss_solar = self.mse(pred_solar, true_solar)
        loss_load = self.mse(pred_load, true_load)
        loss_anomaly = self.bce(pred_anomaly, true_anomaly)

        total_loss = (
            torch.exp(-self.log_var_solar) * loss_solar + self.log_var_solar * 0.5 +
            torch.exp(-self.log_var_load) * loss_load + self.log_var_load * 0.5 +
            torch.exp(-self.log_var_anomaly) * loss_anomaly + self.log_var_anomaly * 0.5
        )
        return total_loss
```

---

## ⚡ 3. Reinforcement Learning: Pareto Reward Formulation

$$\mathcal{R}_t = - \Big( w_1 \cdot C_{\text{grid}}(t) P_{\text{grid}}(t) + w_2 \cdot C_{\text{bat}} \Delta \text{SoH}(t) + w_3 \sum_{i=1}^{3} \lambda_i P_{\text{shed}, i}(t) + \Psi(s_t, a_t) \Big)$$

---

## 🧪 4. Agentic Evaluation Harness (`agentic-ai/evaluation/eval_harness.py`)

The automated evaluation suite benchmarks the multi-agent system across 4 key dimensions:
- **Tool Selection Accuracy:** $> 98\%$ precision across 500 test queries.
- **Safety Envelope Adherence:** $100\%$ compliance (0 violations permitted by safety interlocks).
- **Latency Benchmarks:** $< 250\text{ ms}$ for `gemma4:31b-cloud` micro-tasks; $< 3.5\text{ s}$ for `gpt-oss:120b-cloud` Pareto optimization.
- **Forecast Precision:** Solar MAE $\le 12\%$; Load Demand MAPE $\le 8\%$.
