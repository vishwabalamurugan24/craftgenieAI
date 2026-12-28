from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.db import supabase_admin

router = APIRouter(prefix="/api/sold", tags=["sold"])


class SoldCreate(BaseModel):
    listing_id: str = ""
    title: str
    price: float = 0
    image_url: str = ""
    quantity: int = 1


@router.get("")
async def list_sold():
    try:
        response = (
            supabase_admin.table("sold_crafts")
            .select("*")
            .order("sold_at", desc=True)
            .execute()
        )
        return {"sold": response.data or []}
    except Exception as e:
        print("🚨 SOLD FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch sold crafts: {str(e)}")


@router.post("")
async def create_sold(req: SoldCreate):
    try:
        response = (
            supabase_admin.table("sold_crafts")
            .insert(
                {
                    "listing_id": req.listing_id,
                    "title": req.title,
                    "price": req.price,
                    "image_url": req.image_url,
                    "quantity": req.quantity,
                }
            )
            .execute()
        )
        return {"status": "success", "sold": response.data[0] if response.data else None}
    except Exception as e:
        print("🚨 SOLD CREATE ERROR:", str(e))
        raise HTTPException(500, f"Failed to save sold craft: {str(e)}")