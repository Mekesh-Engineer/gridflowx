# 📊 Monitoring & Logging

## Observability, Structured FastAPI Logging, Prometheus Metrics, and Audit Trails

**Document ID:** `DOC-21`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** DevOps Engineering Document · Operations Master Reference  
**Maintained By:** Site Reliability Engineering & System Operations Team  

---

## 📋 Purpose

This document defines the observability architecture for GridFlowX, covering metrics scraping (Prometheus), structured ASGI request logging, Agentic AI health telemetry, and immutable audit trails on **Supabase PostgreSQL**.

---

## 🏗️ Observability Architecture

```mermaid
flowchart TD
    subgraph APPLICATIONS ["App Runtimes"]
        FASTAPI["⚙️ FastAPI Backend (:8000)\n(Structured JSON Logs & /health)"]
        AI_ENGINE["🧠 Agentic AI Health Monitor\n(agentic-ai/monitoring/health_monitor.py)"]
        ESP32["🔌 ESP32 Edge Node\n(1Hz WebSocket Status Stream)"]
    end

    subgraph METRICS ["📈 Observability Pipeline"]
        PROM["Prometheus\n(Scrapes Latency & Throughput)"]
        GRAFANA["Grafana\n(Visualizes Telemetry & System KPIs)"]
    end

    subgraph DATABASE_AUDIT ["☁️ Authoritative Data & Audit Platform"]
        PG_AUDIT["Supabase PostgreSQL\n(public.audit_logs & public.relay_audit)"]
    end

    FASTAPI --> PROM
    AI_ENGINE --> PROM
    PROM --> GRAFANA
    FASTAPI --> PG_AUDIT
```

---

## 📝 Structured Request Logging (`backend/middleware/logging.py`)

Every HTTP request and WebSocket connection event is emitted as structured JSON:

```python
import time
import logging
from fastapi import Request

logger = logging.getLogger("gridflowx.access")

async def log_requests_middleware(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start_time) * 1000, 2)
    
    logger.info({
        "timestamp": time.time(),
        "method": request.method,
        "path": request.url.path,
        "status_code": response.status_code,
        "latency_ms": duration_ms,
        "client_ip": request.client.host if request.client else "unknown"
    })
    return response
```

---

## 🛡️ Immutable Regulatory Audit Logging

Security-relevant actions (e.g., manual relay overrides, setpoint updates, emergency stops, supervisor recovery commands) are logged immutably into Supabase `public.audit_logs`:

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | TEXT (PK) | Cryptographic transaction identifier |
| `timestamp` | TIMESTAMPTZ | UTC event timestamp |
| `actor_uid` | TEXT | Supabase Auth unique identifier |
| `actor_email` | TEXT | Email of the authenticated actor |
| `actor_role` | TEXT | Privilege level (`admin`, `supervisor`, `operator`) |
| `action` | TEXT | Operation name (`RELAY_OVERRIDE`, `EMERGENCY_RECOVERY`) |
| `severity` | TEXT | Audit classification (`INFO`, `WARNING`, `CRITICAL`) |
| `status` | TEXT | Outcome (`SUCCESS`, `FAILED`, `BLOCKED_BY_SAFETY`) |
| `details` | JSONB | Machine-readable parameter snapshot |
| `hash` | TEXT | Cryptographic SHA-256 integrity signature |
