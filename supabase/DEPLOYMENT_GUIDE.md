# GridFlowX: Supabase Deployment & Synchronization Guide

**Project Reference ID:** `esdsdkxwgjwambmomcha`  
**Endpoint:** `https://esdsdkxwgjwambmomcha.supabase.co`  
**Version:** Supabase PostgreSQL 15+ / Next.js 15 / FastAPI 3.0.0  

---

## 1. Overview of Supabase Database Objects

The database schema manages 20 core tables across telemetry, microgrid devices, alerts, audit trails, and multi-tier RBAC:

| Category | Objects / Tables |
| :--- | :--- |
| **Core Authentication & RBAC** | `public.users`, `public.user_profiles`, `public.api_keys` |
| **Edge Hardware & Actuators** | `public.devices`, `public.relay_audit` |
| **Real-Time Telemetry** | `public.telemetry` (1Hz high-frequency stream) |
| **Safety & Incident Alerts** | `public.alerts`, `public.alert_rules`, `public.audit_logs` |
| **Operational & Dispatch** | `public.system_configurations`, `public.work_orders`, `public.support_tickets`, `public.reports` |
| **Agentic AI & Autonomy** | `public.ai_conversations`, `public.ai_messages`, `public.agent_tasks`, `public.agent_task_queue`, `public.ai_memory` |
| **Security Functions & Triggers** | `public.is_admin()`, `public.protect_user_role_escalation()` |

---

## 2. Deployment Methods

### Method A: Supabase Web Dashboard SQL Editor (Recommended & Instant)

1. Open your Supabase Dashboard:  
   👉 **https://supabase.com/dashboard/project/esdsdkxwgjwambmomcha/sql/new**
2. Open the file [`supabase/unified_setup.sql`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/supabase/unified_setup.sql).
3. Copy the entire contents and paste into the SQL Editor.
4. Click **Run** (or press `Ctrl + Enter`).
5. The script is **100% idempotent** (`CREATE TABLE IF NOT EXISTS`, `DROP POLICY IF EXISTS`, `ON CONFLICT DO NOTHING`). It will safely create/update all tables, policies, functions, triggers, and realtime publications.

---

### Method B: Supabase CLI Migration Synchronization

If you have your database password or access token configured:

```bash
# 1. Link your local project to the remote project
npx supabase link --project-ref esdsdkxwgjwambmomcha

# 2. Push all sequential migrations
npx supabase db push
```

#### Migration History Sequence:
1. `supabase/migrations/20261001000000_gridflowx_schema.sql`: Base tables and DDL
2. `supabase/migrations/20261002000000_unified_gridflowx_setup.sql`: Complete functions, RLS, and seed data
3. `supabase/migrations/20261003000000_security_hardening.sql`: Security Definer role escalation prevention trigger

---

## 3. Applying Only the Security Hardening Trigger (Delta Migration)

If you have already run the base schema and only need to apply the new security patch:

1. Open **SQL Editor** in Supabase:  
   👉 **https://supabase.com/dashboard/project/esdsdkxwgjwambmomcha/sql/new**
2. Paste the contents of [`supabase/migrations/20261003000000_security_hardening.sql`](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/supabase/migrations/20261003000000_security_hardening.sql):

```sql
CREATE OR REPLACE FUNCTION public.protect_user_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        IF NOT (public.is_admin() OR auth.role() = 'service_role') THEN
            RAISE EXCEPTION 'Access Denied: Only system administrators can modify user role permissions.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_users_role_escalation ON public.users;
CREATE TRIGGER trg_protect_users_role_escalation
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_user_role_escalation();

DROP TRIGGER IF EXISTS trg_protect_user_profiles_role_escalation ON public.user_profiles;
CREATE TRIGGER trg_protect_user_profiles_role_escalation
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_user_role_escalation();
```
3. Click **Run**.

---

## 4. Verification Check

To verify connectivity and table readiness from the command line:

```bash
python -c "from backend.database.supabase_client import supabase_manager; print('Connected:', supabase_manager.is_connected); res = supabase_manager.client.table('devices').select('id, name, status').execute(); print('Devices:', res.data)"
```

Expected output:
```
Connected: True
Devices: [{'id': 'GFX-ESP32-MASTER-01', 'name': 'Main Solar Microgrid Controller', 'status': 'ONLINE'}]
```
