# 💾 Database Schema (Supabase PostgreSQL Platform)

## Relational Schema, Complete 19-Table Inventory, Foreign Keys, Indexes, Triggers, RLS Security Policies, and Realtime Replication

**Document ID:** `DOC-DATABASE`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Data Engineering Document · Schema Reference  
**Maintained By:** Platform Architecture & Data Engineering Team  
**Related Specs:** [13_Authentication.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/13_Authentication.md) · [15_Security_Rules_and_RLS.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/15_Security_Rules_and_RLS.md) · [14_Access_Control_and_RBAC.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/14_Access_Control_and_RBAC.md) · [16_Supabase_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/16_Supabase_Architecture.md)

---

## 📋 Purpose & Architectural Scope

This document defines the complete authoritative relational database schema for the GridFlowX v3.2.0 platform hosted on **Supabase PostgreSQL 15+**. The legacy NoSQL Firestore architecture and transient Redis caches have been completely superseded by a unified PostgreSQL data platform featuring version-controlled SQL migrations, strict foreign key constraints, automated triggers, Row Level Security (RLS) enforcement across 19 tables, and native Supabase Realtime WebSocket replication.

---

## 🐘 Complete 19-Table Inventory & Architecture

```
public/
├── Core Identity & Hardware Gateways:
│   ├── user_profiles (1:1 with auth.users, RBAC roles: admin, supervisor, operator, auditor, user)
│   ├── devices (ESP32 Gateways, Edge Nodes, Microgrid Nodes)
│   └── api_keys (M2M Programmatic Access, Scoped Ingestion Tokens)
│
├── High-Frequency Time-Series & Controls:
│   ├── telemetry (1Hz Sensor Stream: Solar, Load, Battery, Grid, Relays, Core 0 Failsafe)
│   ├── energy_metrics (Aggregated hourly/daily/monthly kWh flows, costs, carbon savings)
│   └── relay_audit (Relay Actuation History, Override Latches, Actor Attribution)
│
├── Monitoring, Diagnostics & Auditing:
│   ├── alerts (Real-Time Diagnostic Alarms, Acknowledgment State, Trip Reason)
│   ├── alert_rules (Dynamic Threshold Rules, Hysteresis, Action Webhooks)
│   ├── audit_logs (Immutable Cryptographic SHA-256 Tamper-Evident Trail)
│   └── system_configurations (Global Safety Envelopes, Tariffs, Operational Modes)
│
├── Operations & Asset Management:
│   ├── support_tickets (Level-2 Engineering Incident Tracking)
│   ├── work_orders (Preventive & Corrective Field Maintenance Schedules)
│   └── reports (Generated CSV/PDF Audit & Energy Performance Reports)
│
└── Agentic AI & Memory Persistence:
    ├── ai_conversations (Copilot Chat Thread Metadata & Context Windows)
    ├── ai_messages (Message Stream, Tool Invocations, Telemetry Snippets)
    ├── agent_tasks (Multi-Agent Long-Running Task Executions & State Trees)
    ├── agent_task_queue (Distributed Task Orchestration Queue & Priority Worker Pool)
    ├── ai_memory (Episodic & Semantic Knowledge Embeddings, LangGraph Checkpoints)
    └── fault_predictions (Predictive Maintenance Component Failure Risk Scores)
```

---

## 📊 Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    auth_users ||--|| user_profiles : "1:1 Identity Sync"
    user_profiles ||--o{ devices : "manages"
    user_profiles ||--o{ audit_logs : "initiates action"
    user_profiles ||--o{ ai_conversations : "owns thread"
    user_profiles ||--o{ support_tickets : "submits"
    user_profiles ||--o{ work_orders : "assigned to"
    
    devices ||--o{ telemetry : "streams 1Hz"
    devices ||--o{ alerts : "generates"
    devices ||--o{ relay_audit : "records switch event"
    devices ||--o{ fault_predictions : "evaluates risk"
    
    ai_conversations ||--o{ ai_messages : "contains"
    ai_conversations ||--o{ agent_tasks : "spawns"
    agent_tasks ||--o{ agent_task_queue : "enqueues sub-jobs"
    
    alert_rules ||--o{ alerts : "triggers"
```

---

## 📜 Complete DDL Schema Specification

### 1. `user_profiles` (1:1 with `auth.users`)
```sql
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'supervisor', 'operator', 'auditor', 'user')),
    display_name TEXT,
    first_name TEXT,
    last_name TEXT,
    phone_number TEXT,
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login TIMESTAMPTZ,
    preferences JSONB NOT NULL DEFAULT '{"theme": "dark", "notifications": {"email": true, "sms": false, "in_app": true}, "dashboard_layout": "default"}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON public.user_profiles (role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles (email);
```

---

### 2. `devices` (Edge Gateways & Nodes)
```sql
CREATE TABLE IF NOT EXISTS public.devices (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    device_type TEXT NOT NULL DEFAULT 'esp32_gateway' CHECK (device_type IN ('esp32_gateway', 'arduino_mega', 'virtual_simulator', 'bms_node', 'inverter_substation')),
    firmware_version TEXT NOT NULL DEFAULT 'v3.2.0',
    mac_address TEXT UNIQUE,
    ip_address TEXT,
    status TEXT NOT NULL DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'warning', 'critical', 'maintenance')),
    assigned_user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    location JSONB DEFAULT '{"facility": "HQ Microgrid", "rack": "Rack-A", "coordinates": [37.7749, -122.4194]}'::jsonb,
    last_seen TIMESTAMPTZ,
    config JSONB NOT NULL DEFAULT '{"sampling_rate_hz": 1, "safety_envelope": "standard", "relay_count": 8}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_devices_status ON public.devices (status);
CREATE INDEX IF NOT EXISTS idx_devices_assigned_user ON public.devices (assigned_user_id);
```

---

### 3. `telemetry` (1Hz Time-Series Data)
```sql
CREATE TABLE IF NOT EXISTS public.telemetry (
    id BIGSERIAL PRIMARY KEY,
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    solar_power_w DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    solar_voltage_v DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    solar_current_a DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    load_power_w DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    load_current_a DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    grid_power_w DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    grid_voltage_v DOUBLE PRECISION NOT NULL DEFAULT 230.0,
    grid_frequency_hz DOUBLE PRECISION NOT NULL DEFAULT 50.0,
    battery_soc_pct DOUBLE PRECISION NOT NULL DEFAULT 74.5,
    battery_voltage_v DOUBLE PRECISION NOT NULL DEFAULT 12.8,
    battery_current_a DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    battery_temp_c DOUBLE PRECISION NOT NULL DEFAULT 31.5,
    battery_soh_pct DOUBLE PRECISION NOT NULL DEFAULT 98.2,
    relay_states BOOLEAN[] NOT NULL DEFAULT '{true,true,false,true,false,true,false,true}',
    core0_failsafe_active BOOLEAN NOT NULL DEFAULT false,
    ambient_temp_c DOUBLE PRECISION DEFAULT 25.0,
    heatsink_temp_c DOUBLE PRECISION DEFAULT 42.0,
    bus_voltage_ripple DOUBLE PRECISION DEFAULT 0.02,
    metrics JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_telemetry_device_time ON public.telemetry (device_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_timestamp ON public.telemetry (timestamp DESC);
```

---

### 4. `energy_metrics` (Aggregated Flow & Economics)
```sql
CREATE TABLE IF NOT EXISTS public.energy_metrics (
    id BIGSERIAL PRIMARY KEY,
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    solar_generated_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    grid_imported_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    grid_exported_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    battery_charged_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    battery_discharged_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    load_consumed_kwh DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    cost_saved_usd DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    co2_avoided_kg DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    peak_demand_kw DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_energy_metrics_device_period ON public.energy_metrics (device_id, period_start DESC);
```

---

### 5. `relay_audit` (Actuation Tracking)
```sql
CREATE TABLE IF NOT EXISTS public.relay_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    relay_index INTEGER NOT NULL CHECK (relay_index BETWEEN 0 AND 7),
    relay_name TEXT NOT NULL,
    previous_state BOOLEAN NOT NULL,
    new_state BOOLEAN NOT NULL,
    actuator_type TEXT NOT NULL CHECK (actuator_type IN ('AI_AGENT', 'MANUAL_OPERATOR', 'FAILSAFE_CORE0', 'SCHEDULED_JOB')),
    actor_id TEXT NOT NULL,
    rationale TEXT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_relay_audit_device ON public.relay_audit (device_id, timestamp DESC);
```

---

### 6. `alerts` & 7. `alert_rules` (Diagnostics & Alarms)
```sql
CREATE TABLE IF NOT EXISTS public.alert_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    metric_name TEXT NOT NULL,
    operator TEXT NOT NULL CHECK (operator IN ('>', '>=', '<', '<=', '==', '!=')),
    threshold DOUBLE PRECISION NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'ERROR', 'CRITICAL')),
    duration_seconds INTEGER NOT NULL DEFAULT 5,
    is_active BOOLEAN NOT NULL DEFAULT true,
    notification_channels TEXT[] DEFAULT '{"in_app", "email"}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    rule_id UUID REFERENCES public.alert_rules(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'ERROR', 'CRITICAL')),
    metric_name TEXT,
    triggered_value DOUBLE PRECISION,
    threshold_value DOUBLE PRECISION,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED', 'DISMISSED')),
    acknowledged_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    acknowledged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_device_status ON public.alerts (device_id, status, created_at DESC);
```

---

### 8. `audit_logs` (Tamper-Evident Security Log)
```sql
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_uid TEXT NOT NULL,
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'INFO' CHECK (severity IN ('INFO', 'WARNING', 'ERROR', 'CRITICAL')),
    status TEXT NOT NULL DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'FAILURE', 'BLOCKED')),
    resource TEXT NOT NULL DEFAULT 'system',
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs (actor_uid);
```

---

### 9. `system_configurations` (System Setpoints & Modes)
```sql
CREATE TABLE IF NOT EXISTS public.system_configurations (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('general', 'safety', 'tariffs', 'ai_tuning', 'hardware')),
    is_sensitive BOOLEAN NOT NULL DEFAULT false,
    updated_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### 10. `support_tickets`, 11. `work_orders`, 12. `reports`
```sql
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'WAITING_ON_CLIENT', 'RESOLVED', 'CLOSED')),
    created_by UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    device_id TEXT REFERENCES public.devices(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'STANDARD' CHECK (priority IN ('ROUTINE', 'STANDARD', 'URGENT', 'EMERGENCY')),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    assigned_technician_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    scheduled_for TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    checklist JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    report_type TEXT NOT NULL CHECK (report_type IN ('ENERGY_AUDIT', 'MAINTENANCE_LOG', 'SECURITY_COMPLIANCE', 'AI_PERFORMANCE')),
    generated_by UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    parameters JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### 13. `api_keys` (Programmatic Access)
```sql
CREATE TABLE IF NOT EXISTS public.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key_name TEXT NOT NULL,
    key_hash TEXT NOT NULL UNIQUE,
    key_prefix TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    scopes TEXT[] NOT NULL DEFAULT '{"telemetry:read"}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    expires_at TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### 14–19. Agentic AI Ecosystem (`ai_conversations`, `ai_messages`, `agent_tasks`, `agent_task_queue`, `ai_memory`, `fault_predictions`)
```sql
CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Microgrid Operational Session',
    model_family TEXT NOT NULL DEFAULT 'gemma4:31b-cloud',
    context_tokens INTEGER DEFAULT 0,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.ai_messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'agent', 'system')),
    content TEXT NOT NULL,
    model_used TEXT DEFAULT 'gemma4:31b-cloud',
    telemetry_snippet JSONB,
    tools_used TEXT[] DEFAULT '{}',
    tokens_used INTEGER DEFAULT 0,
    latency_ms DOUBLE PRECISION DEFAULT 0.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.agent_tasks (
    id TEXT PRIMARY KEY,
    task_name TEXT NOT NULL,
    agent_type TEXT NOT NULL CHECK (agent_type IN ('SOLAR_FORECASTER', 'LOAD_FORECASTER', 'BATTERY_HEALTH', 'FAULT_DETECTION', 'ENERGY_DISPATCH', 'ORCHESTRATOR')),
    status TEXT NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    progress_pct DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    input_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    output_result JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.agent_task_queue (
    id BIGSERIAL PRIMARY KEY,
    task_id TEXT NOT NULL REFERENCES public.agent_tasks(id) ON DELETE CASCADE,
    priority INTEGER NOT NULL DEFAULT 5,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    locked_by TEXT,
    locked_at TIMESTAMPTZ,
    attempts INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 3
);

CREATE TABLE IF NOT EXISTS public.ai_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL,
    memory_type TEXT NOT NULL CHECK (memory_type IN ('EPISODIC', 'SEMANTIC', 'PROCEDURAL', 'FAULT_CASE')),
    content TEXT NOT NULL,
    embedding VECTOR(1536), -- Optional pgvector embedding for semantic retrieval
    importance_score DOUBLE PRECISION DEFAULT 1.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.fault_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    component_name TEXT NOT NULL CHECK (component_name IN ('INVERTER_MOSFET', 'BATTERY_CELLS', 'DC_BUS_CAPACITOR', 'SOLAR_PANEL_STRING', 'GRID_RECTIFIER', 'RELAY_MATRIX')),
    failure_risk_pct DOUBLE PRECISION NOT NULL CHECK (failure_risk_pct BETWEEN 0.0 AND 100.0),
    predicted_rul_hours DOUBLE PRECISION,
    root_cause_explanation TEXT,
    recommended_action TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON public.ai_messages (conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_status ON public.agent_tasks (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_fault_predictions_device ON public.fault_predictions (device_id, timestamp DESC);
```

---

## ⚡ 20. Database Triggers & Automatic User Sync

```sql
-- Auto-create user_profile on auth.users registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, role, display_name, created_at, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'operator'),
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

---

## 🔒 21. Realtime Publication Enablement

```sql
-- Enable Supabase Realtime WebSocket broadcast on critical operational tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.devices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.relay_audit;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.agent_tasks;
```

---

## 🗺️ Cross-Reference Links

| Document | Purpose |
|:---|:---|
| [13_Authentication.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/13_Authentication.md) | Supabase GoTrue Auth, JWT claims sync, and cookie session management |
| [15_Security_Rules_and_RLS.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/15_Security_Rules_and_RLS.md) | Detailed RLS policies across all 19 database tables |
| [14_Access_Control_and_RBAC.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/14_Access_Control_and_RBAC.md) | 5-tier RBAC matrix and capability boundaries |
| [16_Supabase_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/16_Supabase_Architecture.md) | Supabase Cloud architectural layout, replication, and backup configuration |
| [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md) | FastAPI endpoint binding to Supabase PostgreSQL |
