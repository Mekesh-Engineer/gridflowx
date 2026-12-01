-- ==============================================================================
-- Migration: 20261003000000_security_hardening.sql
-- Description: Enforces PostgreSQL database-level privilege escalation prevention.
-- Author: GridFlowX Enterprise Engineering
-- ==============================================================================

-- 1. Create Security Definer trigger function to prevent client role escalation
CREATE OR REPLACE FUNCTION public.protect_user_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Detect if role column is modified
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        -- Only allow modification if executor is already an administrator or service_role
        IF NOT (public.is_admin() OR auth.role() = 'service_role') THEN
            RAISE EXCEPTION 'Access Denied: Only system administrators can modify user role permissions.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

-- 2. Attach trigger to public.users
DROP TRIGGER IF EXISTS trg_protect_users_role_escalation ON public.users;
CREATE TRIGGER trg_protect_users_role_escalation
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_user_role_escalation();

-- 3. Attach trigger to public.user_profiles
DROP TRIGGER IF EXISTS trg_protect_user_profiles_role_escalation ON public.user_profiles;
CREATE TRIGGER trg_protect_user_profiles_role_escalation
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_user_role_escalation();

-- Verification Notice
DO $$
BEGIN
    RAISE NOTICE 'GridFlowX Security Hardening Migration Applied: Role escalation triggers active.';
END $$;
