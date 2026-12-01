# 🛡️ Security Rules & Compliance

## TLS 1.3, FastAPI CORS, Supabase Row Level Security (RLS), Rate Limiting, and Secrets Management

**Document ID:** `DOC-11`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Security Design Document · Compliance Reference  
**Maintained By:** Security Engineering & Systems Safety Team  

---

## 📋 Purpose

This document defines the security controls, transit encryption, PostgreSQL Row Level Security (RLS) policies, input validation rules, and secrets management procedures for the GridFlowX platform across the **FastAPI Enterprise Backend** and **Supabase PostgreSQL Data Platform**.

---

## 🎯 Scope

- Transport Layer Security (TLS 1.3) for WebSockets and API communication
- CORS, rate-limiting, and error sanitization configurations on FastAPI
- Supabase PostgreSQL Row Level Security (RLS) policies across all 19 application tables
- Pydantic v2 input validation on the backend
- Cloud environment secrets management (Supabase, Ollama Cloud, Hardware Secrets)

---

## 🔒 Transit Encryption

All communication channels traverse encrypted pathways:

```mermaid
flowchart TD
    ESP32["🔌 ESP32 Edge Client"] <-->|"WSS (TLS 1.3)\nPort 8000 (/ws/telemetry)"| FASTAPI["⚙️ FastAPI Backend (:8000)"]
    NEXTJS["💻 Next.js 15 App Router"] <-->|"HTTPS / WSS (TLS 1.3)\nPort 8000 (/ws/client)"| FASTAPI
    FASTAPI <-->|"TLS 1.3 / Service Role"| SUPABASE["☁️ Supabase Cloud (PostgreSQL 15+)"]
    NEXTJS <-->|"HTTPS (TLS 1.3) / SSR"| SUPABASE
```

---

## 🛡️ FastAPI Application Security

### 1. CORS Configuration (`backend/middleware/cors.py`)

```python
from fastapi.middleware.cors import CORSMiddleware

def setup_cors(app):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
            "https://gridflowx.vercel.app",
            "https://gridflowx.app"
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )
```

### 2. Rate Limiting & DoS Protection
- General REST routes: Max 100 requests per 15-minute window per IP.
- Authentication endpoints: Max 5 attempts per 15-minute window.
- Edge WebSocket: Throttled to 1Hz streaming per device ID with token authentication.

### 3. Pydantic v2 Input Validation

```python
from pydantic import BaseModel, Field

class RelayOverrideRequest(BaseModel):
    device_id: str = Field(default="GFX-ESP32-MASTER-01", description="Target microgrid device ID")
    relay_index: int = Field(..., ge=0, le=7, description="Relay channel index (0-7)")
    new_state: bool = Field(..., description="Target state of the relay")
    reason: str = Field(..., min_length=3, max_length=200, description="Operational justification")
```

---

## 🐘 Supabase PostgreSQL Row Level Security (RLS) Policies

All 19 tables in the `public` schema have Row Level Security enabled:

```sql
-- Enable RLS across application tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relay_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alert_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_task_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memory ENABLE ROW LEVEL SECURITY;

-- Telemetry: Public/Authenticated read
CREATE POLICY "Public read for telemetry" ON public.telemetry FOR SELECT USING (true);

-- Devices: Public/Authenticated read
CREATE POLICY "Public read for devices" ON public.devices FOR SELECT USING (true);

-- Alerts & Rules: Public/Authenticated read
CREATE POLICY "Public read for alerts" ON public.alerts FOR SELECT USING (true);
CREATE POLICY "Public read for alert_rules" ON public.alert_rules FOR SELECT USING (true);

-- User Profiles: Self Read & Update
CREATE POLICY "Users can read own user_profile" ON public.user_profiles 
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own user_profile" ON public.user_profiles 
  FOR UPDATE USING (auth.uid() = id);

-- AI Conversations: Isolated per user
CREATE POLICY "Users access own AI conversations" ON public.ai_conversations 
  FOR ALL USING (auth.uid() = user_id::uuid);

-- Service Role Key: Full bypass for backend API
CREATE POLICY "Service role full access on telemetry" ON public.telemetry 
  FOR ALL USING (true) WITH CHECK (true);
```

---

## 🔑 Secrets Management Matrix

| Secret Variable | Target Service | Usage |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Frontend & Backend | Public Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Frontend | Public Supabase anonymous client key |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend Server | Privileged service key for background workers |
| `OLLAMA_CLOUD_API_KEY` | Backend & AI Runtime | Authentication to Ollama Cloud API |
| `DEVICE_WS_TOKEN` | Backend & ESP32 Firmware| Cryptographic token for WebSocket handshake |
| `EDGE_SHARED_SECRET` | Backend & ESP32 Firmware| Shared secret for HMAC command verification |
