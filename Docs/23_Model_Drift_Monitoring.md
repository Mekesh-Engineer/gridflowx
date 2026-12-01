# 📉 Model Drift Monitoring

## Continuous Evaluation, Drift Detection, Retraining Triggers, and Model Health

**Document ID:** `DOC-19`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** MLOps Document · Engineering Master Reference  
**Maintained By:** AI Systems Architecture & Continuous Validation Team  

---

## 📋 Purpose

This document defines the continuous model evaluation pipeline, data distribution drift detection algorithms, performance degradation alerts, automated retraining triggers, and model versioning strategy for the GridFlowX AI platform.

---

## 🏗️ Monitoring Pipeline Architecture

```mermaid
flowchart TD
    subgraph REALTIME ["⚡ Real-Time Ingestion (Every 15 min)"]
        PRED["Forecast / Dispatch Output\n(Solar, Load, Anomaly)"]
        ACTUAL["Ground Truth\n(Actual ADC readings 15 min later)"]
        PRED & ACTUAL --> METRICS["Compute Error Metrics\n(MAE, MAPE, residuals)"]
        METRICS --> STORE_M["Store in Supabase\npublic.telemetry & metrics"]
    end

    subgraph DAILY ["📊 Daily Batch (2 AM UTC)"]
        STORE_M --> DRIFT_DATA["Data Drift Detection\n(KS-Test & PSI distributions)"]
        STORE_M --> DRIFT_CONCEPT["Concept Drift Detection\n(Residual trend analysis)"]
        DRIFT_DATA --> REPORT["Daily Drift Diagnostics"]
        DRIFT_CONCEPT --> REPORT
    end

    subgraph TRIGGER ["🔔 Alert & Adaptation"]
        REPORT --> CHECK{"Drift Exceeds\nThreshold (p < 0.01)?"}
        CHECK -->|No| LOG["Log: Model Healthy"]
        CHECK -->|Yes| ALERT["⚠️ Model Drift Alert\n(public.alerts & Copilot Flag)"]
        ALERT --> ADAPT["Update Calibration Parameters\nor Trigger Offline Fine-Tuning"]
    end
```

---

## 📊 Drift Detection Algorithms (`agentic-ai/monitoring/drift_detector.py`)

### 1. Kolmogorov-Smirnov (KS) Test for Covariate Shift

Detects whether incoming solar irradiance or electrical load distributions diverge from baseline training datasets:

```python
from scipy import stats
import numpy as np

class DataDriftDetector:
    def __init__(self, reference_data: np.ndarray, alpha: float = 0.01):
        self.reference_data = reference_data
        self.alpha = alpha

    def evaluate_feature_drift(self, current_batch: np.ndarray) -> dict:
        ks_stat, p_value = stats.ks_2samp(self.reference_data, current_batch)
        has_drifted = p_value < self.alpha
        return {
            "ks_statistic": float(ks_stat),
            "p_value": float(p_value),
            "drift_detected": has_drifted
        }
```

### 2. Population Stability Index (PSI)

$$\text{PSI} = \sum_{i=1}^{B} \left( P_i - Q_i \right) \times \ln\left(\frac{P_i}{Q_i}\right)$$
- $\text{PSI} < 0.1$: No significant distribution shift.
- $0.1 \le \text{PSI} < 0.2$: Moderate shift; flag for observation.
- $\text{PSI} \ge 0.2$: Severe covariate shift; trigger fine-tuning and model parameter adaptation.
