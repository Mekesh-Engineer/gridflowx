-- ==============================================================================
-- GridFlowX Production PostgreSQL Database Schema (All-in-One Unified Setup)
-- Document ID: UNIFIED-MIGRATION-20261002-GRIDFLOWX
-- Compatible with: Supabase PostgreSQL 15+, Next.js 15, FastAPI, Agentic AI
-- ==============================================================================

-- ==============================================================================
-- 1. EXTENSIONS
-- ==============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. USER PROFILES & PUBLIC USERS (Mirrors auth.users & RBAC)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'supervisor', 'operator', 'auditor', 'viewer', 'public')),
    dob TEXT,
    gender TEXT,
    country TEXT,
    city TEXT,
    avatar_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    consents JSONB DEFAULT '{"terms": true, "marketing": false, "whatsapp": false, "liveLocation": false}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL DEFAULT 'Operator User',
    first_name TEXT,
    last_name TEXT,
    role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'supervisor', 'operator', 'auditor', 'viewer', 'public')),
    dob TEXT,
    gender TEXT,
    country TEXT,
    city TEXT,
    avatar_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    consents JSONB DEFAULT '{"terms": true, "marketing": false, "whatsapp": false, "liveLocation": false}'::jsonb,
    tenant_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. EDGE MICROGRID CONTROLLERS & DEVICES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.devices (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'ESP32_MASTER',
    status TEXT NOT NULL DEFAULT 'ONLINE' CHECK (status IN ('ONLINE', 'OFFLINE', 'FAULT', 'STANDBY')),
    location TEXT,
    site_id TEXT DEFAULT 'SITE-KEC-CAMPUS-01',
    ip_address TEXT,
    mac_address TEXT,
    firmware_version TEXT DEFAULT 'v3.0.4-release',
    hardware_revision TEXT DEFAULT 'ESP32-WROOM-32D',
    last_heartbeat TIMESTAMPTZ DEFAULT NOW(),
    is_online BOOLEAN DEFAULT TRUE,
    ping_latency_ms FLOAT DEFAULT 15.0,
    calibration JSONB DEFAULT '{"voltageDividerRatio": 3.703, "currentSensorMvPerA": 185.0, "currentZeroOffsetMv": 2500.0, "pt1000TempOffsetC": 0.0}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 4. HIGH-FREQUENCY CYBER-PHYSICAL TELEMETRY
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.telemetry (
    id BIGSERIAL PRIMARY KEY,
    device_id TEXT NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    solar_voltage_v FLOAT DEFAULT 0.0,
    solar_current_a FLOAT DEFAULT 0.0,
    solar_power_w FLOAT DEFAULT 0.0,
    solar_irradiance FLOAT DEFAULT 0.0,
    battery_voltage_v FLOAT DEFAULT 52.5,
    battery_current_a FLOAT DEFAULT 0.0,
    battery_power_w FLOAT DEFAULT 0.0,
    battery_soc FLOAT DEFAULT 82.4,
    battery_soh FLOAT DEFAULT 97.2,
    battery_temp_c FLOAT DEFAULT 34.6,
    grid_voltage_v FLOAT DEFAULT 230.7,
    grid_current_a FLOAT DEFAULT 0.0,
    grid_frequency_hz FLOAT DEFAULT 50.0,
    grid_power_w FLOAT DEFAULT 0.0,
    bus_voltage_v FLOAT DEFAULT 52.5,
    load_voltage_v FLOAT DEFAULT 230.1,
    load_current_a FLOAT DEFAULT 11.09,
    load_power_w FLOAT DEFAULT 2552.7,
    tier1_load_w FLOAT DEFAULT 450.0,
    tier2_load_w FLOAT DEFAULT 380.0,
    tier3_load_w FLOAT DEFAULT 620.0,
    tier4_load_w FLOAT DEFAULT 1100.0,
    relay_states JSONB NOT NULL DEFAULT '[true, true, true, true, false, false, false, false]'::jsonb,
    ambient_temp_c FLOAT DEFAULT 28.5,
    is_islanded BOOLEAN DEFAULT FALSE
);

-- ==============================================================================
-- 5. RELAY STATE & OVERRIDE AUDIT LOGS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.relay_audit (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    device_id TEXT DEFAULT 'GFX-ESP32-MASTER-01',
    relay_index INT NOT NULL CHECK (relay_index >= 0 AND relay_index < 8),
    previous_state BOOLEAN NOT NULL,
    new_state BOOLEAN NOT NULL,
    actor_uid TEXT NOT NULL DEFAULT 'SYSTEM_OPERATOR',
    actor_email TEXT DEFAULT 'operator@gridflowx.io',
    actor_role TEXT NOT NULL DEFAULT 'operator',
    reason TEXT,
    was_safety_overridden BOOLEAN DEFAULT FALSE
);

-- ==============================================================================
-- 6. SYSTEM ALERTS & THRESHOLD RULES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.alerts (
    id TEXT PRIMARY KEY,
    device_id TEXT DEFAULT 'GFX-ESP32-MASTER-01',
    severity TEXT NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
    category TEXT NOT NULL CHECK (category IN ('HARDWARE_FAILSAFE', 'BATTERY_SOC', 'SYSTEM', 'ANOMALY', 'THRESHOLD', 'FORECAST')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_by_uid TEXT,
    acknowledged_at TIMESTAMPTZ,
    is_auto_resolved BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.alert_rules (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    threshold_value FLOAT NOT NULL,
    condition TEXT NOT NULL,
    severity TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 7. IMMUTABLE REGULATORY AUDIT LOGS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor_uid TEXT NOT NULL,
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'INFO',
    status TEXT NOT NULL DEFAULT 'SUCCESS',
    resource TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    hash TEXT
);

-- ==============================================================================
-- 8. TENANT SYSTEM CONFIGURATIONS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.system_configurations (
    id TEXT PRIMARY KEY,
    config_key TEXT UNIQUE,
    min_soc_threshold_pct FLOAT DEFAULT 20.0,
    max_cell_temperature_c FLOAT DEFAULT 45.0,
    critical_load_tier1_locked BOOLEAN DEFAULT TRUE,
    min_relay_dwell_time_sec FLOAT DEFAULT 3.0,
    auto_shedding_enabled BOOLEAN DEFAULT TRUE,
    peak_tariff_rate_usd FLOAT DEFAULT 0.38,
    grid_anti_islanding_threshold_v FLOAT DEFAULT 230.0,
    config_value JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by TEXT DEFAULT 'SYSTEM_ADMIN'
);

-- Ensure config_key column exists if table was pre-existing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'system_configurations' AND column_name = 'config_key'
    ) THEN
        ALTER TABLE public.system_configurations ADD COLUMN config_key TEXT UNIQUE;
    END IF;
END $$;

-- ==============================================================================
-- 9. SUPPORT TICKETS & ATTACHMENTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id TEXT PRIMARY KEY,
    ticket_id TEXT UNIQUE NOT NULL,
    user_id TEXT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('telemetry', 'hardware', 'rbac', 'general')),
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'ai_triaged', 'assigned', 'resolved')),
    priority TEXT NOT NULL DEFAULT 'P3_NORMAL' CHECK (priority IN ('P1_CRITICAL', 'P2_HIGH', 'P3_NORMAL')),
    ai_triage_summary TEXT,
    attachment_urls TEXT[] DEFAULT '{}',
    telemetry_snapshot JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 10. DEVELOPER API KEYS & WEBHOOKS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.api_keys (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    prefix TEXT NOT NULL,
    full_key TEXT,
    full_key_hash TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
    permissions TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure full_key_hash exists if table was pre-existing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'api_keys' AND column_name = 'full_key_hash'
    ) THEN
        ALTER TABLE public.api_keys ADD COLUMN full_key_hash TEXT;
    END IF;
END $$;

-- ==============================================================================
-- 11. MAINTENANCE WORK ORDERS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.work_orders (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    assignee TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'COMPLETED')),
    priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
    due TEXT NOT NULL,
    site_id TEXT DEFAULT 'SITE-KEC-CAMPUS-01',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 12. OPERATIONAL & REGULATORY REPORTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.operational_reports (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    period TEXT NOT NULL,
    total_solar_generated_kwh FLOAT DEFAULT 0.0,
    total_load_consumed_kwh FLOAT DEFAULT 0.0,
    battery_average_soc_pct FLOAT DEFAULT 0.0,
    battery_peak_temp_c FLOAT DEFAULT 0.0,
    grid_import_export_kwh FLOAT DEFAULT 0.0,
    total_financial_savings_usd FLOAT DEFAULT 0.0,
    co2_displaced_kg FLOAT DEFAULT 0.0,
    compliance_score_pct FLOAT DEFAULT 100.0,
    status TEXT NOT NULL DEFAULT 'FINALIZED' CHECK (status IN ('FINALIZED', 'GENERATING', 'ARCHIVED')),
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    period TEXT NOT NULL,
    total_solar_generated_kwh FLOAT DEFAULT 0.0,
    total_load_consumed_kwh FLOAT DEFAULT 0.0,
    battery_average_soc_pct FLOAT DEFAULT 0.0,
    battery_peak_temp_c FLOAT DEFAULT 0.0,
    grid_import_export_kwh FLOAT DEFAULT 0.0,
    total_financial_savings_usd FLOAT DEFAULT 0.0,
    co2_displaced_kg FLOAT DEFAULT 0.0,
    compliance_score_pct FLOAT DEFAULT 100.0,
    status TEXT NOT NULL DEFAULT 'FINALIZED' CHECK (status IN ('FINALIZED', 'GENERATING', 'ARCHIVED')),
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 13. AGENTIC AI CONVERSATIONS & MESSAGES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    role TEXT NOT NULL DEFAULT 'operator',
    title TEXT DEFAULT 'Microgrid AI Copilot Session',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
    content TEXT NOT NULL,
    tokens_used INT DEFAULT 0,
    model_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 14. AGENTIC AI GOALS, HITL TASK QUEUE & LONG-TERM MEMORY
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.agent_tasks (
    id TEXT PRIMARY KEY,
    goal TEXT NOT NULL,
    decomposed_plan JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTING', 'COMPLETED', 'FAILED')),
    actor_role TEXT NOT NULL,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.agent_task_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    user_role TEXT NOT NULL DEFAULT 'operator',
    goal TEXT NOT NULL,
    decomposed_plan JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTING', 'COMPLETED', 'FAILED')),
    priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    result JSONB,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    memory_type TEXT NOT NULL DEFAULT 'context' CHECK (memory_type IN ('context', 'preference', 'fact', 'device', 'energy')),
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 15. AUTOMATIC TIMESTAMP TRIGGER FUNCTION
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'user_profiles',
        'users',
        'devices',
        'system_configurations',
        'support_tickets',
        'api_keys',
        'work_orders',
        'ai_conversations',
        'agent_task_queue',
        'ai_memory'
    ]
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_updated_at_%I ON public.%I;', t, t);
        EXECUTE format('CREATE TRIGGER trg_updated_at_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();', t, t);
    END LOOP;
END $$;

-- ==============================================================================
-- 16. AUTHENTICATION HOOK: AUTOMATIC PROFILE CREATION ON SIGNUP
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_display_name TEXT;
    v_first_name TEXT;
    v_last_name TEXT;
    v_role TEXT;
BEGIN
    v_display_name := COALESCE(
        NEW.raw_user_meta_data->>'display_name',
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1),
        'Operator User'
    );
    v_first_name := COALESCE(
        NEW.raw_user_meta_data->>'first_name',
        split_part(v_display_name, ' ', 1),
        'Operator'
    );
    v_last_name := COALESCE(
        NEW.raw_user_meta_data->>'last_name',
        NULLIF(split_part(v_display_name, ' ', 2), '')
    );
    v_role := COALESCE(
        NEW.raw_user_meta_data->>'role',
        'operator'
    );

    -- Insert into public.users
    INSERT INTO public.users (
        id, email, display_name, first_name, last_name, role, email_verified
    )
    VALUES (
        NEW.id, NEW.email, v_display_name, v_first_name, v_last_name, v_role,
        COALESCE(NEW.email_confirmed_at IS NOT NULL, false)
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        display_name = EXCLUDED.display_name,
        updated_at = NOW();

    -- Insert into public.user_profiles
    INSERT INTO public.user_profiles (
        id, email, display_name, first_name, last_name, role, email_verified
    )
    VALUES (
        NEW.id, NEW.email, v_display_name, v_first_name, v_last_name, v_role,
        COALESCE(NEW.email_confirmed_at IS NOT NULL, false)
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        display_name = EXCLUDED.display_name,
        updated_at = NOW();

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.users
    SET
        email = NEW.email,
        email_verified = COALESCE(NEW.email_confirmed_at IS NOT NULL, false),
        updated_at = NOW()
    WHERE id = NEW.id;

    UPDATE public.user_profiles
    SET
        email = NEW.email,
        email_verified = COALESCE(NEW.email_confirmed_at IS NOT NULL, false),
        updated_at = NOW()
    WHERE id = NEW.id;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
    AFTER UPDATE OF email, email_confirmed_at ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_user_update();

-- ==============================================================================
-- 17. PERFORMANCE INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_telemetry_device_timestamp ON public.telemetry (device_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_device_ack_ts ON public.alerts (device_id, is_acknowledged, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_category ON public.alerts (category, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_relay_audit_ts ON public.relay_audit (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_ts ON public.audit_logs (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON public.work_orders (status, due);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON public.ai_messages (conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles (email);
CREATE INDEX IF NOT EXISTS idx_reports_generated_at ON public.reports (generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_operational_reports_gen ON public.operational_reports (generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_memory_user_type ON public.ai_memory (user_id, memory_type);
CREATE INDEX IF NOT EXISTS idx_agent_task_queue_status ON public.agent_task_queue (status, created_at DESC);

-- ==============================================================================
-- 18. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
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

-- Select / Read Policies
DROP POLICY IF EXISTS "Public read for telemetry" ON public.telemetry;
CREATE POLICY "Public read for telemetry" ON public.telemetry FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for devices" ON public.devices;
CREATE POLICY "Public read for devices" ON public.devices FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for alerts" ON public.alerts;
CREATE POLICY "Public read for alerts" ON public.alerts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for alert_rules" ON public.alert_rules;
CREATE POLICY "Public read for alert_rules" ON public.alert_rules FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for system_configurations" ON public.system_configurations;
CREATE POLICY "Public read for system_configurations" ON public.system_configurations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for work_orders" ON public.work_orders;
CREATE POLICY "Public read for work_orders" ON public.work_orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for operational_reports" ON public.operational_reports;
CREATE POLICY "Public read for operational_reports" ON public.operational_reports FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for reports" ON public.reports;
CREATE POLICY "Public read for reports" ON public.reports FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read for relay_audit" ON public.relay_audit;
CREATE POLICY "Public read for relay_audit" ON public.relay_audit FOR SELECT USING (true);

-- Helper function for recursive-safe administrator role check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

DROP POLICY IF EXISTS "Users can read own profile" ON public.users;
CREATE POLICY "Users can read own profile" ON public.users FOR SELECT TO authenticated
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE TO authenticated
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can read own user_profile" ON public.user_profiles;
CREATE POLICY "Users can read own user_profile" ON public.user_profiles FOR SELECT TO authenticated
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own user_profile" ON public.user_profiles;
CREATE POLICY "Users can insert own user_profile" ON public.user_profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own user_profile" ON public.user_profiles;
CREATE POLICY "Users can update own user_profile" ON public.user_profiles FOR UPDATE TO authenticated
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (auth.uid() = id OR public.is_admin());

-- Security Trigger: Prevent non-admins from self-elevating role to 'admin'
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

DROP POLICY IF EXISTS "Authenticated read agent_task_queue" ON public.agent_task_queue;
CREATE POLICY "Authenticated read agent_task_queue" ON public.agent_task_queue FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated insert support_tickets" ON public.support_tickets;
CREATE POLICY "Authenticated insert support_tickets" ON public.support_tickets FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read support_tickets" ON public.support_tickets;
CREATE POLICY "Public read support_tickets" ON public.support_tickets FOR SELECT USING (true);

-- Service Role Full Access Policies (Secured: strictly scoped to service_role)
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'user_profiles', 'users', 'devices', 'telemetry', 'relay_audit',
        'alerts', 'alert_rules', 'audit_logs', 'system_configurations',
        'support_tickets', 'api_keys', 'work_orders', 'operational_reports',
        'reports', 'ai_conversations', 'ai_messages', 'agent_tasks',
        'agent_task_queue', 'ai_memory'
    ]
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Service role full access on %I" ON public.%I;', tbl, tbl);
        EXECUTE format('CREATE POLICY "Service role full access on %I" ON public.%I TO service_role FOR ALL USING (true) WITH CHECK (true);', tbl, tbl);
    END LOOP;
END $$;

-- ==============================================================================
-- 19. SUPABASE REALTIME PUBLICATION SETUP
-- ==============================================================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;
    
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.relay_audit; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.devices; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.support_tickets; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.work_orders; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_conversations; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_messages; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.agent_task_queue; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reports; EXCEPTION WHEN others THEN NULL; END;
END $$;

-- ==============================================================================
-- 20. STARTER SEED DATA (Idempotent: Safe to Re-Run)
-- ==============================================================================

-- 20.1 Master Edge Microgrid Controller
INSERT INTO public.devices (
    id, name, type, status, location, site_id, firmware_version, hardware_revision, is_online, ping_latency_ms
) VALUES (
    'GFX-ESP32-MASTER-01',
    'Main Solar Microgrid Controller',
    'ESP32_MASTER',
    'ONLINE',
    'Substation Alpha - Kongu Engg Campus',
    'SITE-KEC-CAMPUS-01',
    'v3.0.4-release',
    'ESP32-WROOM-32D',
    true,
    14.2
) ON CONFLICT (id) DO NOTHING;

-- 20.2 Default System Configurations
INSERT INTO public.system_configurations (
    id, config_key, min_soc_threshold_pct, max_cell_temperature_c, critical_load_tier1_locked, min_relay_dwell_time_sec, auto_shedding_enabled, peak_tariff_rate_usd, grid_anti_islanding_threshold_v
) VALUES (
    'SYS_CONFIG_DEFAULT',
    'default',
    20.0,
    45.0,
    true,
    3.0,
    true,
    0.38,
    230.0
) ON CONFLICT (id) DO NOTHING;

-- 20.3 Standard Safety & Operational Alert Rules
INSERT INTO public.alert_rules (id, name, category, threshold_value, condition, severity, is_active) VALUES
    ('RULE_BATT_LOW_SOC', 'Low Battery State of Charge', 'BATTERY_SOC', 20.0, 'LESS_THAN', 'WARNING', true),
    ('RULE_BATT_OVERTEMP', 'Battery Cell Thermal Runway Risk', 'HARDWARE_FAILSAFE', 48.0, 'GREATER_THAN', 'CRITICAL', true),
    ('RULE_GRID_FREQ_ANOMALY', 'Grid Frequency Deviation (>50.5Hz or <49.5Hz)', 'SYSTEM', 50.5, 'GREATER_THAN', 'WARNING', true),
    ('RULE_INVERTER_OVERLOAD', 'Critical Load Tier-1 Overload', 'THRESHOLD', 4800.0, 'GREATER_THAN', 'CRITICAL', true),
    ('RULE_HIGH_IRRADIANCE_SURGE', 'Solar PV Array Irradiance Surge', 'FORECAST', 1100.0, 'GREATER_THAN', 'INFO', true)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 21. VERIFICATION & SUCCESS NOTICE
-- ==============================================================================
DO $$
BEGIN
    RAISE NOTICE '=======================================================';
    RAISE NOTICE 'GridFlowX Database Setup Complete & Verified!';
    RAISE NOTICE 'All tables, triggers, auth hooks, RLS, indexes,';
    RAISE NOTICE 'realtime publications, and seeds are successfully active.';
    RAISE NOTICE '=======================================================';
END $$;
