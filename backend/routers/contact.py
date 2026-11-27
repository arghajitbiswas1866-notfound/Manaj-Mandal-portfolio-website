
from collections import deque
from threading import Lock
from time import monotonic

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, EmailStr
from typing import Literal

from supabase_client import supabase
from auth import get_admin_client
from email_service import send_enquiry_notification


router = APIRouter(
    prefix="/api/contact",
    tags=["Contact Enquiries"]
)

CONTACT_RATE_LIMIT = 5
CONTACT_RATE_WINDOW_SECONDS = 600
_contact_attempts: dict[str, deque[float]] = {}
_contact_attempts_lock = Lock()
_next_cleanup = 0.0


def _contact_rate_limit_delay(client_ip: str, now: float | None = None) -> int:
    global _next_cleanup

    current_time = monotonic() if now is None else now
    window_start = current_time - CONTACT_RATE_WINDOW_SECONDS

    with _contact_attempts_lock:
        if current_time >= _next_cleanup:
            expired_ips = [
                ip
                for ip, attempts in _contact_attempts.items()
                if not attempts or attempts[-1] <= window_start
            ]
            for ip in expired_ips:
                del _contact_attempts[ip]
            _next_cleanup = current_time + CONTACT_RATE_WINDOW_SECONDS

        attempts = _contact_attempts.setdefault(client_ip, deque())
        while attempts and attempts[0] <= window_start:
            attempts.popleft()

        if len(attempts) >= CONTACT_RATE_LIMIT:
            return max(
                1,
                int(CONTACT_RATE_WINDOW_SECONDS - (current_time - attempts[0])),
            )

        attempts.append(current_time)
        return 0


# =====================================
# REQUEST MODELS
# =====================================

class ContactEnquiryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    subject: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=1, max_length=10000)


class ContactEnquiryUpdate(BaseModel):
    status: Literal["new", "read", "resolved"]


# =====================================
# PUBLIC: SUBMIT ENQUIRY
# =====================================

@router.post("/")
def submit_enquiry(enquiry: ContactEnquiryCreate, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    retry_after = _contact_rate_limit_delay(client_ip)
    if retry_after:
        raise HTTPException(
            status_code=429,
            detail="Too many enquiries. Please try again later.",
            headers={"Retry-After": str(retry_after)},
        )

    try:
        data = {
            key: str(value).strip()
            for key, value in enquiry.model_dump().items()
        }

        if not all(data.values()):
            raise HTTPException(
                status_code=400,
                detail="All fields are required."
            )

        # Save enquiry without requesting a returned database row.
        supabase.table("contact_enquiries").insert(
            data,
            returning="minimal"
        ).execute()

        # Send notification using the submitted enquiry data.
        # Email failure does not affect the saved enquiry.
        email_sent = send_enquiry_notification(data)

        return {
            "success": True,
            "message": "Your enquiry has been submitted successfully.",
            "email_notification": (
                "sent" if email_sent else "not_sent"
            )
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Contact enquiry submission error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to submit your enquiry."
        )


# =====================================
# ADMIN: VIEW ALL ENQUIRIES
# =====================================

@router.get("/admin")
def get_enquiries(
    admin=Depends(get_admin_client)
):
    try:
        response = (
            admin
            .table("contact_enquiries")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data or []

    except Exception as error:
        print(f"Error retrieving enquiries: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve enquiries."
        )


# =====================================
# ADMIN: UPDATE ENQUIRY STATUS
# =====================================

@router.patch("/admin/{enquiry_id}")
def update_enquiry(
    enquiry_id: str,
    update: ContactEnquiryUpdate,
    admin=Depends(get_admin_client)
):
    try:
        response = (
            admin
            .table("contact_enquiries")
            .update(update.model_dump())
            .eq("id", enquiry_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Enquiry not found."
            )

        return {
            "success": True,
            "message": "Enquiry status updated.",
            "data": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error updating enquiry: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to update enquiry."
        )


# =====================================
# ADMIN: DELETE ENQUIRY
# =====================================

@router.delete("/admin/{enquiry_id}")
def delete_enquiry(
    enquiry_id: str,
    admin=Depends(get_admin_client)
):
    try:
        response = (
            admin
            .table("contact_enquiries")
            .delete()
            .eq("id", enquiry_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Enquiry not found."
            )

        return {
            "success": True,
            "message": "Enquiry deleted successfully."
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error deleting enquiry: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to delete enquiry."
        )
