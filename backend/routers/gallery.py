
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from uuid import UUID

from supabase_client import supabase
from auth import get_admin_client

router = APIRouter(prefix="/api/gallery", tags=["Gallery"])


class GalleryCreate(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: str
    image_alt: Optional[str] = None
    category: Optional[str] = None
    status: str = "draft"
    display_order: int = 0


class GalleryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    image_alt: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    display_order: Optional[int] = None


@router.get("/")
def get_public_gallery():
    try:
        response = (
            supabase.table("gallery")
            .select("*")
            .eq("status", "published")
            .order("display_order", desc=False)
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/admin")
def get_admin_gallery(client=Depends(get_admin_client)):
    try:
        response = (
            client.table("gallery")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/admin")
def create_gallery_item(
    item: GalleryCreate,
    client=Depends(get_admin_client)
):
    try:
        data = item.model_dump()
        data["status"] = data["status"].lower()

        if data["status"] not in ["draft", "published"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be draft or published."
            )

        response = (
            client.table("gallery")
            .insert(data)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Gallery image could not be created."
            )

        return response.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/admin/{image_id}")
def update_gallery_item(
    image_id: UUID,
    item: GalleryUpdate,
    client=Depends(get_admin_client)
):
    try:
        data = item.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update."
            )

        if data.get("status") is not None:
            data["status"] = data["status"].lower()

            if data["status"] not in ["draft", "published"]:
                raise HTTPException(
                    status_code=400,
                    detail="Status must be draft or published."
                )

        data["updated_at"] = datetime.now(timezone.utc).isoformat()

        response = (
            client.table("gallery")
            .update(data)
            .eq("id", str(image_id))
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Gallery image not found."
            )

        return response.data[0]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/admin/{image_id}")
def delete_gallery_item(
    image_id: UUID,
    client=Depends(get_admin_client)
):
    try:
        response = (
            client.table("gallery")
            .delete()
            .eq("id", str(image_id))
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Gallery image not found."
            )

        return {
            "message": "Gallery image deleted successfully."
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
