
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from supabase_client import supabase
from auth import get_admin_client


router = APIRouter(
    prefix="/api/news",
    tags=["News"]
)


# ==========================================
# REQUEST MODELS
# ==========================================

class NewsCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    slug: str = Field(min_length=1, max_length=255)
    excerpt: str | None = None
    content: str = Field(min_length=1)
    category: str | None = None
    cover_image_url: str | None = None
    status: Literal["draft", "published"] = "draft"


class NewsUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    slug: str | None = Field(default=None, min_length=1, max_length=255)
    excerpt: str | None = None
    content: str | None = Field(default=None, min_length=1)
    category: str | None = None
    cover_image_url: str | None = None
    status: Literal["draft", "published"] | None = None


# ==========================================
# PUBLIC: GET PUBLISHED NEWS
# ==========================================

@router.get("/")
def get_published_news():
    try:
        response = (
            supabase
            .table("news")
            .select("*")
            .eq("status", "published")
            .order("published_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as error:
        print("PUBLIC NEWS FETCH ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch published news."
        )


# ==========================================
# ADMIN: GET ALL NEWS
# ==========================================

@router.get("/admin")
def get_all_news(
    admin_client=Depends(get_admin_client)
):
    try:
        response = (
            admin_client
            .table("news")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return response.data

    except Exception as error:
        print("ADMIN NEWS FETCH ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch news records."
        )


# ==========================================
# ADMIN: CREATE NEWS
# ==========================================

@router.post("/admin", status_code=201)
def create_news(
    news: NewsCreate,
    admin_client=Depends(get_admin_client)
):
    try:
        news_data = news.model_dump()

        if news.status == "published":
            news_data["published_at"] = datetime.now(
                timezone.utc
            ).isoformat()

        response = (
            admin_client
            .table("news")
            .insert(news_data)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="News article was not created."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        print("NEWS CREATE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to create news article."
        )


# ==========================================
# ADMIN: UPDATE NEWS
# ==========================================

@router.patch("/admin/{news_id}")
def update_news(
    news_id: str,
    news: NewsUpdate,
    admin_client=Depends(get_admin_client)
):
    news_data = news.model_dump(exclude_unset=True)

    if not news_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided."
        )

    if news_data.get("status") == "published":
        news_data["published_at"] = datetime.now(
            timezone.utc
        ).isoformat()

    elif news_data.get("status") == "draft":
        news_data["published_at"] = None

    try:
        response = (
            admin_client
            .table("news")
            .update(news_data)
            .eq("id", news_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="News article not found."
            )

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        print("NEWS UPDATE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to update news article."
        )


# ==========================================
# ADMIN: DELETE NEWS
# ==========================================

@router.delete("/admin/{news_id}")
def delete_news(
    news_id: str,
    admin_client=Depends(get_admin_client)
):
    try:
        response = (
            admin_client
            .table("news")
            .delete()
            .eq("id", news_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="News article not found."
            )

        return {
            "message": "News article deleted successfully.",
            "id": news_id
        }

    except HTTPException:
        raise

    except Exception as error:
        print("NEWS DELETE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to delete news article."
        )
