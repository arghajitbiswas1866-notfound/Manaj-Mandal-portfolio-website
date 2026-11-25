
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from uuid import UUID

from supabase_client import supabase
from auth import get_admin_client

router = APIRouter(prefix="/api/events", tags=["Events"])


# CREATE EVENT SCHEMA
class EventCreate(BaseModel):
    title: str
    slug: str
    description: str
    event_date: datetime

    end_date: Optional[datetime] = None
    venue: Optional[str] = None
    address: Optional[str] = None
    cover_image_url: Optional[str] = None

    summary: Optional[str] = None
    category: Optional[str] = None
    contact_name: Optional[str] = None
    contact_phone: Optional[str] = None
    registration_link: Optional[str] = None

    status: str = "draft"


# UPDATE EVENT SCHEMA
class EventUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    event_date: Optional[datetime] = None

    end_date: Optional[datetime] = None
    venue: Optional[str] = None
    address: Optional[str] = None
    cover_image_url: Optional[str] = None

    summary: Optional[str] = None
    category: Optional[str] = None
    contact_name: Optional[str] = None
    contact_phone: Optional[str] = None
    registration_link: Optional[str] = None

    status: Optional[str] = None


# PUBLIC: FETCH PUBLISHED EVENTS
@router.get("/")
def get_public_events():
    try:
        response = (
            supabase.table("events")
            .select("*")
            .eq("status", "published")
            .order("event_date", desc=False)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: FETCH ALL EVENTS
@router.get("/admin")
def get_admin_events(client=Depends(get_admin_client)):
    try:
        response = (
            client.table("events")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: CREATE EVENT
@router.post("/admin")
def create_event(
    event: EventCreate,
    client=Depends(get_admin_client)
):
    try:
        response = (
            client.table("events")
            .insert(event.model_dump())
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Event could not be created."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: UPDATE EVENT
@router.patch("/admin/{event_id}")
def update_event(
    event_id: UUID,
    event: EventUpdate,
    client=Depends(get_admin_client)
):
    try:
        data = event.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update."
            )

        data["updated_at"] = datetime.now(timezone.utc).isoformat()

        response = (
            client.table("events")
            .update(data)
            .eq("id", str(event_id))
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Event not found."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: DELETE EVENT
@router.delete("/admin/{event_id}")
def delete_event(
    event_id: UUID,
    client=Depends(get_admin_client)
):
    try:
        response = (
            client.table("events")
            .delete()
            .eq("id", str(event_id))
            .execute()
        )

        return {"message": "Event deleted successfully."}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
