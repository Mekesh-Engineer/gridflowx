# 📈 Performance Benchmarking

## Latency Benchmarks, Throughput Metrics, Dual Cloud Model Profiling, and HIL Results

**Document ID:** `DOC-18`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Engineering Metrics Document · QA Master Reference  
**Maintained By:** Performance Engineering & AI Systems Validation Team  

---

## 📋 Purpose

This document defines the performance benchmarks, KPI targets, measurement methodology, load testing procedures, and empirical Hardware-in-the-Loop (HIL) results for all GridFlowX cyber-physical components.

---

## ⚡ Performance KPI Targets & Achieved Results

### 1. AI Inference Pipeline & Cloud Model Profiling

| Component / Model | Execution Target | Achieved | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Gemma 4 31B Cloud (`gemma4:31b-cloud`)** | $< 2500\text{ ms}$ | **240 ms** | ✅ Exceeds | Micro-control, tool calling & NLU |
| **GPT-OSS 120B Cloud (`gpt-oss:120b-cloud`)** | $< 8000\text{ ms}$ | **1.85 s** | ✅ Exceeds | Pareto CMDP optimization & diagnostics |
| **Local Ollama Fallback (`qwen2.5:3b`)** | $< 150\text{ ms}$ | **65 ms** | ✅ Exceeds | 1-token probe & emergency local dispatch |
| **Perception Transformer (ONNX CPU)** | $< 20\text{ ms}$ | **12.5 ms** | ✅ Exceeds | 96-step sliding window inference |
| **Rainflow Cycle Extraction** | $< 5\text{ ms}$ | **1.2 ms** | ✅ Exceeds | Real-time half/full cycle extraction |

### 2. Backend API & Database Response Times (p95)

| Endpoint / Operation | Target | Achieved | Notes |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/telemetry/live` | $< 50\text{ ms}$ | **18 ms** | In-memory ring buffer |
| `GET /api/v1/telemetry/history` | $< 200\text{ ms}$ | **62 ms** | Supabase PostgreSQL indexed query |
| `POST /api/v1/relays/override` | $< 100\text{ ms}$ | **35 ms** | WebSocket command transmission |
| `GET /api/ai/health` | $< 500\text{ ms}$ | **110 ms** | Ollama Cloud connectivity ping |
| Supabase Auth Session Refresh | $< 150\text{ ms}$ | **75 ms** | GoTrue JWT validation |

### 3. WebSocket & Real-Time Telemetry

| Metric | Target | Achieved | Notes |
| :--- | :--- | :--- | :--- |
| WebSocket Handshake Latency | $< 250\text{ ms}$ | **85 ms** | Token validation included |
| Edge-to-Glass Telemetry Propagation | $< 200\text{ ms}$ | **95 ms** | Sensor $\rightarrow$ ESP32 $\rightarrow$ FastAPI $\rightarrow$ UI |
| Broadcast Throughput | 1Hz × 1000 clients | **1000+** | Non-blocking async loop |
| Reconnection Time | $< 5\text{ s}$ | **1.2 s** | Exponential backoff |

### 4. Edge Hardware & Safety Loop

| Metric | Target | Achieved |
| :--- | :--- | :--- |
| FreeRTOS Core 0 Safety Loop Execution | $< 10\text{ ms}$ | **8.3 ms** |
| Relay Mechanical Switching Time | $< 15\text{ ms}$ | **10 ms** (Optocoupled SPDT) |
| ADC Sensor Sampling Frequency | 100 Hz | **100 Hz** (10-sample rolling average) |
| Break-Before-Make Dead Time | 60 ms | **60 ms** (Hardware enforced) |

---

## 🔬 Empirical HIL 24-Hour Benchmark Results

Comparative validation across an accelerated 24-hour solar irradiance and load profile:

| Metric | Unmanaged Baseline | Conventional Rule EMS | GridFlowX (Proposed) | Improvement |
| :--- | :--- | :--- | :--- | :--- |
| **Grid Energy Cost ($)** | \$14.85 | \$11.20 | **\$9.45** | **15.6% cost reduction** |
| **Battery SoH Loss ($\Delta\text{SoH}$)** | 0.084% | 0.055% | **0.043%** | **21.8% degradation reduction**|
| **Critical Tier 1 Uptime** | 98.2% | 99.9% | **100.0%** | **Zero critical outages** |
| **Average Battery Temp** | 38.5°C | 34.2°C | **31.5°C** | **Thermal stress reduced** |
