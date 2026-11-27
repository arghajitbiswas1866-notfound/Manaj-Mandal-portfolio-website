
import os
from uuid import UUID

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client

from supabase_client import SUPABASE_URL, SUPABASE_KEY

security = HTTPBearer(auto_error=False)


def get_admin_client(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    admin_user_id = os.getenv("ADMIN_USER_ID")
    if not admin_user_id:
        raise HTTPException(
            status_code=503,
            detail="Administrator authorization is not configured."
        )

    try:
        admin_user_id = UUID(admin_user_id)
    except ValueError:
        raise HTTPException(
            status_code=503,
            detail="Administrator authorization is not configured."
        )

    token = credentials.credentials

    try:
        client = create_client(SUPABASE_URL, SUPABASE_KEY)

        user_response = client.auth.get_user(token)

        if not user_response.user:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication."
            )

        try:
            authenticated_user_id = UUID(str(user_response.user.id))
        except (AttributeError, TypeError, ValueError):
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication."
            )

        if authenticated_user_id != admin_user_id:
            raise HTTPException(
                status_code=403,
                detail="Administrator access required."
            )

        # Forward the authenticated user's JWT so Supabase RLS
        # policies are enforced on database operations.
        client.postgrest.auth(token)

        return client

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired authentication token."
        )
