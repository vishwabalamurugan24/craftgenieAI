import base64
import uuid
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.db import supabase_admin

router = APIRouter(prefix="/api/listings", tags=["listings"])

BUCKET = "craft-media"


def decode_image_upload(image_base64: str) -> tuple[bytes, str, str]:
    """Return image bytes, file extension and content type from a base64 or data URL."""
    data = image_base64.split(",")[-1]
    raw = base64.b64decode(data)
    is_jpeg = image_base64.lower().startswith("data:image/jpeg") or raw[:3] == b"\xff\xd8\xff"
    if is_jpeg:
        return raw, "jpg", "image/jpeg"
    return raw, "png", "image/png"

class ListingCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    description_en: str
    description_hi: str = ""
    language: str = "en"
    title_local: str = ""
    description_local: str = ""
    price: float = Field(gt=0)
    image_base64: str
    tags: list[str] = []
    status: Literal["draft", "active"] = "active"


class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description_en: Optional[str] = None
    description_hi: Optional[str] = None
    language: Optional[str] = None
    title_local: Optional[str] = None
    description_local: Optional[str] = None
    price: Optional[float] = None
    image_base64: Optional[str] = None
    tags: Optional[list[str]] = None
    status: Optional[Literal["draft", "active"]] = None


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
        image_bytes, ext, content_type = decode_image_upload(req.image_base64)

        file_name = f"listings/{uuid.uuid4()}.{ext}"

        supabase_admin.storage.from_(BUCKET).upload(
            path=file_name,
            file=image_bytes,
            file_options={"content-type": content_type},
        )

        image_url = supabase_admin.storage.from_(BUCKET).get_public_url(file_name)

        response = (
            supabase_admin.table("listings")
            .insert(
                {
                    "title": req.title,
                    "description_en": req.description_en,
                    "description_hi": req.description_hi,
                    "language": req.language or "en",
                    "title_local": req.title_local,
                    "description_local": req.description_local,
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


@router.put("/{listing_id}")
async def update_listing(listing_id: str, req: ListingUpdate):
    """Update an existing listing in place."""
    try:
        # Fetch current listing (for old image cleanup).
        current = (
            supabase_admin.table("listings")
            .select("*")
            .eq("id", listing_id)
            .limit(1)
            .execute()
        )
        if not current.data:
            raise HTTPException(404, "Listing not found.")
        old_image_url = current.data[0].get("image_url") or ""

        patch: dict = {}
        if req.title is not None:
            patch["title"] = req.title
        if req.description_en is not None:
            patch["description_en"] = req.description_en
        if req.description_hi is not None:
            patch["description_hi"] = req.description_hi
        if req.language is not None:
            patch["language"] = req.language
        if req.title_local is not None:
            patch["title_local"] = req.title_local
        if req.description_local is not None:
            patch["description_local"] = req.description_local
        if req.price is not None:
            patch["price"] = req.price
        if req.tags is not None:
            patch["tags"] = req.tags
        if req.status is not None:
            patch["status"] = req.status

        # Upload a new image only if provided; delete the old one after success.
        new_image_url = None
        if req.image_base64:
            image_bytes, ext, content_type = decode_image_upload(req.image_base64)
            file_name = f"listings/{uuid.uuid4()}.{ext}"
            supabase_admin.storage.from_(BUCKET).upload(
                path=file_name,
                file=image_bytes,
                file_options={"content-type": content_type},
            )
            new_image_url = supabase_admin.storage.from_(BUCKET).get_public_url(file_name)
            patch["image_url"] = new_image_url

        if not patch:
            return {"status": "success", "listing": current.data[0]}

        response = (
            supabase_admin.table("listings")
            .update(patch)
            .eq("id", listing_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(404, "Listing not found.")

        # Delete the original image only after the update succeeded.
        if new_image_url and old_image_url and old_image_url != new_image_url:
            try:
                old_path = old_image_url.split(f"{BUCKET}/")[-1]
                if old_path and old_path != old_image_url:
                    supabase_admin.storage.from_(BUCKET).remove([old_path])
            except Exception:
                pass

        return {"status": "success", "listing": response.data[0]}

    except HTTPException:
        raise
    except Exception as e:
        print("🚨 UPDATE ERROR:", str(e))
        raise HTTPException(500, f"Failed to update listing: {str(e)}")


@router.get("/{listing_id}")
async def get_listing(listing_id: str):
    """Fetch a single listing by id."""
    try:
        response = (
            supabase_admin.table("listings")
            .select("*")
            .eq("id", listing_id)
            .limit(1)
            .execute()
        )
        if not response.data:
            raise HTTPException(404, "Listing not found.")
        return {"listing": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("🚨 FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch listing: {str(e)}")


@router.delete("/{listing_id}")
async def delete_listing(listing_id: str):
    """Delete a listing (draft or published)."""
    try:
        response = (
            supabase_admin.table("listings")
            .delete()
            .eq("id", listing_id)
            .execute()
        )
        return {"status": "success", "deleted": len(response.data) if response.data else 0}
    except Exception as e:
        print("🚨 DELETE ERROR:", str(e))
        raise HTTPException(500, f"Failed to delete listing: {str(e)}")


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
