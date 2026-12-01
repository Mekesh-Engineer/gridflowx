# ⚡ GridFlowX — Supabase Architecture & Data Platform Specification

## Cloud Relational Engine, Complete 19-Table Schema, Realtime WebSocket Replication, Row Level Security (RLS), and Edge Device Synchronization

**Document ID:** `DOC-SUPABASE-ARCH-v3`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Author:** GridFlowX Platform Architecture & Systems Engineering Team  
**Status:** Canonical Reference (Production-Approved)  
**Related Specs:** [17_Database_Schema.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md) · [13_Authentication.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/13_Authentication.md) · [15_Security_Rules_and_RLS.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/15_Security_Rules_and_RLS.md) · [14_Access_Control_and_RBAC.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/14_Access_Control_and_RBAC.md) · [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md)

---

## 1. Executive Summary & Architecture Overview

GridFlowX operates on a unified, production-grade **Supabase + PostgreSQL 15+** enterprise data platform. Supabase serves as the single authoritative source of truth across:

1. **Authoritative Relational Data Platform:** PostgreSQL 15+ engine managing all 19 system tables with ACID guarantees, foreign keys, and cascading deletes.
2. **Identity, Authentication & Zero-Trust RBAC:** Supabase GoTrue Auth handling registration, email confirmations, session tokens, and custom JWT role claims (`admin`, `supervisor`, `operator`, `auditor`, `user`).
3. **High-Frequency 1Hz Telemetry Ingestion:** Persistent time-series tables storing solar, battery, grid, and load metrics.
4. **Hardware & Substation Audit Trail:** Cryptographically hashed, tamper-evident audit logs (`audit_logs`, `relay_audit`).
5. **Agentic AI Context & Conversation Persistence:** Storing multi-turn dialogue, tool call records, and task state trees (`ai_conversations`, `ai_messages`, `agent_tasks`, `ai_memory`, `fault_predictions`).
6. **Real-Time Event Broadcasting:** Supabase Realtime WebSocket replication over PostgreSQL Write-Ahead Log (WAL) changes for instant multi-client synchronization.
7. **Secure Cloud Storage:** Encrypted buckets for system diagnostic dumps, firmware binaries, and compliance reports.

```mermaid
flowchart TD
    subgraph Client_Layer [Frontend Layer - Next.js 15 App Router]
        UI[Glassmorphic Web App]
        COPILOT[Floating AI Copilot]
        AUTH_HOOK[useAuth & useLogin Hooks]
        SUB_RT[Supabase Realtime Subscriptions]
    end

    subgraph Gateway_Layer [Backend API Layer - FastAPI :8000]
        REST[REST API Gateway Routers]
        WS[1Hz Telemetry WebSocket /ws/client]
        RBAC_GUARD[JWT RBAC Guard & Policy Engine]
    end

    subgraph AI_Intelligence_Layer [Agentic AI Subsystem - LangGraph 0.2.28]
        ORCH[Production Agent Orchestrator]
        ROUTER[AI Query Router & Intent Classifier]
        AGENTS[6 Specialized ML Agents]
        OLLAMA[Ollama Cloud Engine: Gemma 4 31B / GPT-OSS 120B]
    end

    subgraph Data_Platform_Layer [Supabase Authoritative Platform]
        AUTH[(Supabase Auth: GoTrue)]
        PG_DB[(PostgreSQL 15+ Database: 19 Tables)]
        STORAGE[(Supabase Storage Buckets)]
        REALTIME[(Supabase Realtime Broadcast: WAL)]
    end

    UI --> AUTH_HOOK
    AUTH_HOOK --> AUTH
    UI --> REST
    UI --> WS
    UI --> SUB_RT

    REST --> RBAC_GUARD
    RBAC_GUARD --> AUTH
    REST --> PG_DB
    REST --> ORCH
    WS --> PG_DB

    ORCH --> ROUTER
    ROUTER --> AGENTS
    AGENTS --> OLLAMA
    ORCH --> PG_DB

    PG_DB --> REALTIME
    REALTIME --> SUB_RT
```

---

## 2. Supabase PostgreSQL Relational Schema Architecture

All database schema migrations are version-controlled in `supabase/migrations/`:
- `20261001000000_gridflowx_schema.sql` (Authoritative 19-Table Schema & Core RLS Policies)
- `20261001000002_supplement_schema.sql` (Supplemental Indexes, Functions & Triggers)

### Complete 19-Table Domain Map

```
auth.users (Supabase Auth Identity Engine)
   │
   ├── (1:1) public.user_profiles (RBAC Roles: admin, supervisor, operator, auditor, user)
   │
   ├── (1:N) public.devices (Microgrid Gateways, Edge Nodes & Simulators)
   │           ├── (1:N) public.telemetry (1Hz High-Frequency Time-Series)
   │           ├── (1:N) public.energy_metrics (Hourly/Daily kWh & Cost Aggregates)
   │           ├── (1:N) public.relay_audit (8-Channel Contactor Actuations & Latches)
   │           └── (1:N) public.fault_predictions (Predictive Failure Risk & RUL)
   │
   ├── (1:N) public.alerts & public.alert_rules (Diagnostic Alarms & Hysteresis Rules)
   ├── (1:N) public.audit_logs (Tamper-Evident SHA-256 Cryptographic Log)
   ├── (1:N) public.system_configurations (Dynamic System Setpoints & Tariffs)
   ├── (1:N) public.support_tickets (Level-2 Engineering Incident Tracking)
   ├── (1:N) public.work_orders (Scheduled Maintenance Workflows)
   ├── (1:N) public.reports (Audit & Compliance Report Files)
   ├── (1:N) public.api_keys (Machine-to-Machine Scoped Ingestion Tokens)
   │
   └── (1:N) Agentic AI Persistence Subsystem:
               ├── public.ai_conversations (Session Context & Token Budgets)
               ├── public.ai_messages (Multi-turn History, Tool Calls & Telemetry Snippets)
               ├── public.agent_tasks (Multi-Agent Long-Running Job State Graphs)
               ├── public.agent_task_queue (Distributed Task Dispatch Pool)
               └── public.ai_memory (Episodic, Semantic & Fault-Case Embeddings)
```

---

## 3. Database Table Specifications & Schema Summary

| Table Name | Primary Key | Key Columns | Purpose & Lifecycle |
| :--- | :--- | :--- | :--- |
| `user_profiles` | `id` (UUID $\to$ `auth.users`) | `email`, `role`, `display_name`, `is_active`, `preferences` | Stores user RBAC profiles, synced 1:1 with Auth |
| `devices` | `id` (TEXT) | `name`, `device_type`, `firmware_version`, `status`, `config` | Microgrid hardware gateways & simulated nodes |
| `telemetry` | `id` (BIGSERIAL) | `device_id`, `solar_power_w`, `battery_soc_pct`, `relay_states` | 1Hz continuous telemetry time-series |
| `energy_metrics`| `id` (BIGSERIAL) | `device_id`, `period_start`, `solar_generated_kwh`, `cost_saved_usd` | Aggregated energy flows and economic savings |
| `relay_audit` | `id` (UUID) | `device_id`, `relay_index`, `previous_state`, `new_state`, `actor_id` | Immutable log of all relay actuations |
| `alerts` | `id` (UUID) | `device_id`, `severity`, `title`, `message`, `status` | Real-time system alarms and trip events |
| `alert_rules` | `id` (UUID) | `name`, `metric_name`, `operator`, `threshold`, `severity` | Dynamic threshold rules evaluated by backend |
| `audit_logs` | `id` (TEXT) | `timestamp`, `actor_uid`, `action`, `severity`, `hash` | Cryptographically signed tamper-evident security audit |
| `system_configurations`| `key` (TEXT) | `value` (JSONB), `category`, `is_sensitive`, `updated_by` | Dynamic system settings, safety limits, and tariffs |
| `support_tickets`| `id` (UUID) | `ticket_number`, `title`, `severity`, `status`, `created_by` | Level-2 engineering support workflows |
| `work_orders` | `id` (UUID) | `order_number`, `title`, `priority`, `status`, `assigned_technician_id` | Maintenance field schedules and checklists |
| `reports` | `id` (UUID) | `title`, `report_type`, `file_path`, `generated_by` | Generated audit PDFs, CSVs, and compliance logs |
| `api_keys` | `id` (UUID) | `key_name`, `key_hash`, `user_id`, `scopes`, `is_active` | Scoped API credentials for M2M communication |
| `ai_conversations`| `id` (TEXT) | `user_id`, `title`, `model_family`, `context_tokens` | Multi-turn AI Copilot chat sessions |
| `ai_messages` | `id` (TEXT) | `conversation_id`, `sender`, `content`, `model_used`, `tools_used` | Individual messages, tool outputs, and citations |
| `agent_tasks` | `id` (TEXT) | `task_name`, `agent_type`, `status`, `progress_pct`, `output_result` | Asynchronous multi-agent execution state graphs |
| `agent_task_queue`| `id` (BIGSERIAL) | `task_id`, `priority`, `scheduled_at`, `locked_by` | Priority job queue for distributed AI worker pool |
| `ai_memory` | `id` (UUID) | `session_id`, `memory_type`, `content`, `importance_score` | Working memory and episodic knowledge store |
| `fault_predictions`| `id` (UUID) | `device_id`, `component_name`, `failure_risk_pct`, `predicted_rul_hours` | Predictive maintenance and RUL evaluations |

---

## 4. Row Level Security (RLS) Policies Across 19 Tables

Row Level Security is enabled across all 19 tables in `public.*`. Access is governed by custom JWT claims and authenticated user IDs:

```sql
-- Core RLS Policy Implementations
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relay_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

-- 1. User Profiles Policy
CREATE POLICY "Users read own profile; Admins read all"
    ON public.user_profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id OR (auth.jwt() ->> 'role') IN ('admin', 'supervisor'));

-- 2. Telemetry Ingestion & Realtime Policy
CREATE POLICY "Authenticated operators can read telemetry"
    ON public.telemetry FOR SELECT
    TO authenticated
    USING (true);

-- 3. AI Conversations Isolation Policy
CREATE POLICY "Users access own AI conversations"
    ON public.ai_conversations FOR ALL
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users access own AI messages"
    ON public.ai_messages FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.ai_conversations
            WHERE ai_conversations.id = ai_messages.conversation_id
              AND ai_conversations.user_id = auth.uid()
        )
    );
```

---

## 5. Supabase Realtime Replication Configuration

High-priority operational tables are published to the `supabase_realtime` replication slot, enabling instant frontend updates via WebSocket without polling:

```sql
-- Add operational tables to the Realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.devices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.relay_audit;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.agent_tasks;
```

---

## 6. Frontend Next.js 15 Integration (`@supabase/ssr`)

The Next.js 15 App Router utilizes `@supabase/ssr` to maintain secure, cookie-based session management across Server Components, Client Components, and API Route Handlers:

```typescript
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Handled in Server Component context
          }
        },
      },
    }
  );
}
```

---

## 🗺️ Cross-Reference Links

| Document | Purpose |
|:---|:---|
| [17_Database_Schema.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/17_Database_Schema.md) | Complete DDL definitions, table constraints, and foreign key graphs |
| [13_Authentication.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/13_Authentication.md) | GoTrue authentication lifecycle, JWT claims, and session handling |
| [15_Security_Rules_and_RLS.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/15_Security_Rules_and_RLS.md) | Row Level Security (RLS) rules and security audit framework |
| [14_Access_Control_and_RBAC.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/14_Access_Control_and_RBAC.md) | 5-Tier RBAC permission matrix and endpoint gating |
| [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md) | REST API endpoints and WebSocket telemetry contracts |
