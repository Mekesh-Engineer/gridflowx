# 🔐 Authentication & Authorization (Supabase Auth)

## Supabase Auth, Next.js 15 SSR Cookies, JWT Claims, and FastAPI Token Verification

**Document ID:** `DOC-10`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Security Design Document · Engineering Reference  
**Maintained By:** Security Engineering & Platform Architecture Team  

---

## 📋 Purpose

This document defines the complete authentication and authorization architecture for the GridFlowX platform. Identity management, multi-step user registration, email verification, session persistence, and server-side token validation are driven by **Supabase Auth** (`@supabase/supabase-js` v2.117+, `@supabase/ssr` v0.12+, and backend GoTrue JWT verification).

---

## 🔑 Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    participant USER as Client Browser
    participant NEXT as Next.js 15 Middleware / SSR
    participant SB_AUTH as Supabase Auth (GoTrue)
    participant FASTAPI as FastAPI Server (:8000)
    participant PG as Supabase PostgreSQL

    Note over USER,SB_AUTH: 1. User Authentication (Client / SSR)
    USER->>SB_AUTH: Sign in with Email / Password or OAuth (Google)
    SB_AUTH-->>USER: Return Session Object & Access Token (JWT)
    USER->>NEXT: Set secure HTTP-only cookies via @supabase/ssr
    
    Note over USER,FASTAPI: 2. API / WebSocket Request
    USER->>FASTAPI: Request with Header 'Authorization: Bearer <JWT>'
    FASTAPI->>FASTAPI: Decode JWT & inspect role claims
    FASTAPI->>SB_AUTH: Validate token signature / session state
    SB_AUTH-->>FASTAPI: Authenticated User Context (ID, Email, Role)
    
    alt Token Valid & Role Authorized
        FASTAPI->>PG: Execute Authorized Database Operation
        PG-->>FASTAPI: Query Result
        FASTAPI-->>USER: HTTP 200 / WebSocket Telemetry Stream
    else Token Invalid / Expired / Insufficient Role
        FASTAPI-->>USER: HTTP 401 Unauthorized / 403 Forbidden
    end
```

---

## 👥 Role-Based Access Control (RBAC) Hierarchy

User privileges are enforced at two complementary layers:
1. **Application Layer (FastAPI & Next.js):** Route guards and dependency injectors (`require_operator_or_above`, `require_supervisor_or_above`, `require_admin_only`).
2. **Database Layer (Supabase PostgreSQL RLS):** Policies validating `auth.uid() = id` and `(auth.jwt() ->> 'role')`.

| Role | Weight | Permissions Summary | Route Access |
| :--- | :--- | :--- | :--- |
| **User** | 1 | Basic read-only profile access, public telemetry explorer | `/`, `/explorer`, `/profile`, `/my-tickets` |
| **Auditor** | 2 | Read-only access to live/historical telemetry, reports, and compliance logs | Above + `/dashboard/audit`, `/dashboard/reports` |
| **Operator** | 3 | Real-time telemetry monitoring; Manual relay overrides and load shedding | Above + `/dashboard`, `/dashboard/operations`, `/operator` |
| **Supervisor** | 4 | Operator controls + Alert resolution, emergency recovery authorization, AI task queues | Above + `/dashboard/supervisor`, `/supervisor`, `/dashboard/agentic-ai` |
| **Admin** | 5 | Full system configuration, hardware calibration, user management, API keys | Above + `/dashboard/admin`, `/admin`, `/dashboard/users`, `/dashboard/settings` |

---

## 📝 User Registration & Profile Synchronization

When a new user signs up in GridFlowX:
1. `supabase.auth.signUp()` registers the user in `auth.users`.
2. The PostgreSQL database trigger `on_auth_user_created` automatically provisions synchronized records in `public.users` and `public.user_profiles` with default role `'operator'`.
3. If email verification is enabled, the user is redirected to `/verify-email` until the confirmation link is clicked.

```sql
-- Database trigger in supabase/migrations/20261001000000_gridflowx_schema.sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, email, display_name, role, email_verified)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'role', 'operator'),
        COALESCE(NEW.email_confirmed_at IS NOT NULL, false)
    )
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = NOW();

    INSERT INTO public.user_profiles (id, email, display_name, role, email_verified)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'role', 'operator'),
        COALESCE(NEW.email_confirmed_at IS NOT NULL, false)
    )
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = NOW();

    RETURN NEW;
END;
$$;
```

---

## 🔒 Edge Device Authentication

ESP32 edge controllers authenticate to the `/ws/telemetry` WebSocket endpoint using the `DEVICE_WS_TOKEN` / `EDGE_SHARED_SECRET` handshake header. Unauthenticated or malformed connection attempts are terminated immediately without allocating socket resources.
