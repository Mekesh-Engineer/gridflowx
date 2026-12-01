"""
GridFlowX Supabase Service Integration
=======================================
Provides helper methods for Supabase Auth token validation, audit logging,
support ticket management, and PostgreSQL database queries.
"""

from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
from backend.database.supabase_client import supabase_manager
from backend.core.logging import logger


class SupabaseIntegration:
    """Enterprise service integration with Supabase backend."""

    def __init__(self):
        self.manager = supabase_manager

    def verify_token(self, token: str) -> Dict[str, Any]:
        """
        Decodes and validates a Supabase Auth access token or development token.
        Enforces strict token semantics: arbitrary substring matching is forbidden.
        """
        from backend.core.settings import settings
        from fastapi import HTTPException, status

        token_clean = token.replace("Bearer ", "").strip()
        lower_token = token_clean.lower()

        # 1. Developer token validation (Permitted ONLY when dev_bypass_auth is enabled)
        if lower_token.startswith("dev-") or lower_token.startswith("user-"):
            if not settings.dev_bypass_auth:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Development bypass tokens are rejected in production mode."
                )
            
            # Map valid dev tokens strictly
            role_map = {
                "dev-admin": "admin",
                "dev-supervisor": "supervisor",
                "dev-operator": "operator",
                "dev-auditor": "auditor",
                "dev-viewer": "viewer",
            }
            role = role_map.get(lower_token, "operator")
            return {
                "uid": f"{lower_token}-01",
                "email": f"{role}@gridflowx.io",
                "role": role,
                "authenticated": True,
            }

        # 2. Supabase Auth token verification if connected
        if self.manager.is_connected and len(token_clean) > 30:
            try:
                user_res = self.manager.client.auth.get_user(token_clean)
                if user_res and user_res.user:
                    u = user_res.user
                    role = (
                        u.user_metadata.get("role")
                        or u.app_metadata.get("role")
                        or "operator"
                    )
                    return {
                        "uid": u.id,
                        "email": u.email,
                        "role": role,
                        "authenticated": True,
                    }
            except Exception as e:
                logger.warning(f"Supabase token validation failed ({e})")
                if not settings.dev_bypass_auth:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid or expired session token."
                    )

        # 3. Fallback gate: In production, reject unverified tokens
        if not settings.dev_bypass_auth:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication credentials were not provided or are invalid."
            )

        # Permitted fallback for local dev environment only
        return {
            "uid": "dev-operator-01",
            "email": "operator@gridflowx.io",
            "role": "operator",
            "authenticated": True,
        }

    async def save_audit_event(self, event_data: Dict[str, Any]) -> bool:
        """Saves an audit event to Supabase public.audit_logs table."""
        if not self.manager.is_connected:
            return False
        try:
            pg_record = {
                "id": event_data.get("id", f"LOG-{int(datetime.now(timezone.utc).timestamp())}"),
                "timestamp": event_data.get("timestamp", datetime.now(timezone.utc).isoformat()),
                "actor_uid": event_data.get("actorUid", "SYSTEM_OPERATOR"),
                "actor_email": event_data.get("actorEmail", "operator@gridflowx.io"),
                "actor_role": event_data.get("actorRole", "operator"),
                "action": event_data.get("action", "SYSTEM_EVENT"),
                "severity": event_data.get("severity", "INFO"),
                "status": event_data.get("status", "SUCCESS"),
                "resource": event_data.get("resource", "system"),
                "details": event_data.get("details", {}),
                "hash": event_data.get("hash", ""),
            }
            self.manager.client.table("audit_logs").insert(pg_record).execute()
            return True
        except Exception as e:
            logger.warning(f"Failed to write audit event to Supabase: {e}")
            return False


supabase_integration = SupabaseIntegration()
