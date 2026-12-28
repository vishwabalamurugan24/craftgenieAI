from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.db import supabase_admin

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderItem(BaseModel):
    id: str
    title: str
    price: float = 0
    quantity: int = 1
    image_url: str = ""
    artisan: str = ""
    location: str = ""


class OrderCreate(BaseModel):
    id: str = Field(min_length=1, max_length=64)
    items: list[OrderItem] = []
    total: float = 0
    status: str = "Placed"
    address: dict[str, Any] | None = None
    payment: str | None = None


@router.get("")
async def list_orders():
    try:
        response = (
            supabase_admin.table("orders")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )
        return {"orders": response.data or []}
    except Exception as e:
        print("🚨 ORDERS FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch orders: {str(e)}")


@router.get("/{order_id}")
async def get_order(order_id: str):
    try:
        response = (
            supabase_admin.table("orders")
            .select("*")
            .eq("id", order_id)
            .limit(1)
            .execute()
        )
        if not response.data:
            raise HTTPException(404, "Order not found.")
        return {"order": response.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        print("🚨 ORDER FETCH ERROR:", str(e))
        raise HTTPException(500, f"Failed to fetch order: {str(e)}")


@router.post("")
async def create_order(req: OrderCreate):
    try:
        response = (
            supabase_admin.table("orders")
            .insert(
                {
                    "id": req.id,
                    "items": [i.model_dump() for i in req.items],
                    "total": req.total,
                    "status": req.status,
                    "address": req.address,
                    "payment": req.payment,
                }
            )
            .execute()
        )
        return {"status": "success", "order": response.data[0] if response.data else None}
    except Exception as e:
        print("🚨 ORDER CREATE ERROR:", str(e))
        raise HTTPException(500, f"Failed to save order: {str(e)}")




@router.delete("/{order_id}")
async def delete_order(order_id: str):
    try:
        response = (
            supabase_admin.table("orders")
            .delete()
            .eq("id", order_id)
            .execute()
        )
        return {"status": "success", "deleted": len(response.data) if response.data else 0}
    except Exception as e:
        print("🚨 ORDER DELETE ERROR:", str(e))
        raise HTTPException(500, f"Failed to delete order: {str(e)}")
