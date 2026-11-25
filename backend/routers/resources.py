
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from uuid import UUID

from supabase_client import supabase
from auth import get_admin_client

router = APIRouter(prefix="/api/resources", tags=["Resources"])


# CREATE RESOURCE SCHEMA
class ResourceCreate(BaseModel):
    title: str
    slug: str
    description: Optional[str] = None
    category: Optional[str] = None
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    status: str = "draft"


# UPDATE RESOURCE SCHEMA
class ResourceUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    status: Optional[str] = None


# PUBLIC: FETCH PUBLISHED RESOURCES
@router.get("/")
def get_public_resources():
    try:
        response = (
            supabase.table("resources")
            .select("*")
            .eq("status", "published")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: FETCH ALL RESOURCES
@router.get("/admin")
def get_admin_resources(client=Depends(get_admin_client)):
    try:
        response = (
            client.table("resources")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: CREATE RESOURCE
@router.post("/admin")
def create_resource(
    resource: ResourceCreate,
    client=Depends(get_admin_client)
):
    try:
        response = (
            client.table("resources")
            .insert(resource.model_dump())
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Resource could not be created."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: UPDATE RESOURCE
@router.patch("/admin/{resource_id}")
def update_resource(
    resource_id: UUID,
    resource: ResourceUpdate,
    client=Depends(get_admin_client)
):
    try:
        data = resource.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update."
            )

        data["updated_at"] = datetime.now(timezone.utc).isoformat()

        response = (
            client.table("resources")
            .update(data)
            .eq("id", str(resource_id))
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Resource not found."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ADMIN: DELETE RESOURCE
@router.delete("/admin/{resource_id}")
def delete_resource(
    resource_id: UUID,
    client=Depends(get_admin_client)
):
    try:
        response = (
            client.table("resources")
            .delete()
            .eq("id", str(resource_id))
            .execute()
        )

        return {"message": "Resource deleted successfully."}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
