import base64
import uuid
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.db import supabase_admin

router = APIRouter(prefix="/api/listings", tags=["listings"])

BUCKET = "craft-media"


class ListingCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    description_en: str
    description_hi: str = ""
    price: float = Field(gt=0)
    image_base64: str
    tags: list[str] = []
    status: Literal["draft", "active"] = "active"


@router.get("/all")
async def get_all_listings():
    """Public shop: only published listings."""
    try:
        response = (
            supabase_admin.table("listings")
            .select("*")
            .eq("status", "active")
            .order("created_at", desc=True)
            .execute()
        )
        return {"listings": response.data}
    except Exception as e:
        print("🚨 FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch listings: {str(e)}")


@router.get("/drafts")
async def get_drafts():
    """Listings the artisan has not published yet."""
    try:
        response = (
            supabase_admin.table("listings")
            .select("*")
            .eq("status", "draft")
            .order("created_at", desc=True)
            .execute()
        )
        return {"listings": response.data}
    except Exception as e:
        print("🚨 DRAFT FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch drafts: {str(e)}")


@router.post("/create")
async def create_listing(req: ListingCreate):
    try:
        # 1. Handle the image upload (Base64 to Supabase Storage)
        # Strip the prefix "data:image/png;base64," if it exists
        base64_data = req.image_base64.split(",")[-1]
        image_bytes = base64.b64decode(base64_data)

        file_name = f"listings/{uuid.uuid4()}.png"

        supabase_admin.storage.from_(BUCKET).upload(
            path=file_name,
            file=image_bytes,
            file_options={"content-type": "image/png"},
        )

        image_url = supabase_admin.storage.from_(BUCKET).get_public_url(file_name)

        # 2. Save the listing. A draft can be opened and finished later.
        response = (
            supabase_admin.table("listings")
            .insert(
                {
                    "title": req.title,
                    "description_en": req.description_en,
                    "description_hi": req.description_hi,
                    "price": req.price,
                    "image_url": image_url,
                    "status": req.status,
                    "tags": req.tags,
                }
            )
            .execute()
        )

        return {"status": "success", "listing": response.data[0]}

    except Exception as e:
        print("🚨 DATABASE ERROR:", str(e))
        raise HTTPException(500, f"Failed to save listing: {str(e)}")


@router.post("/{listing_id}/publish")
async def publish_listing(listing_id: str):
    """Move a draft to the public shop."""
    try:
        response = (
            supabase_admin.table("listings")
            .update({"status": "active"})
            .eq("id", listing_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(404, "Listing not found.")
        return {"status": "success", "listing": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("🚨 PUBLISH ERROR:", str(e))
        raise HTTPException(500, f"Failed to publish listing: {str(e)}")
