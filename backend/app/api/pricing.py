from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.pricing_service import suggest_price, validate_final_price

router = APIRouter(prefix="/api/pricing", tags=["pricing"])


class PriceRequest(BaseModel):
    material_cost: float = Field(ge=0)
    hours_worked: float = Field(ge=0)
    craft_type: str = "other"


class ValidateRequest(BaseModel):
    final_price: float = Field(ge=0)
    floor: float = Field(ge=0)


@router.post("/suggest")
async def suggest(req: PriceRequest):
    try:
        return suggest_price(req.material_cost, req.hours_worked, req.craft_type)
    except ValueError as e:
        raise HTTPException(422, str(e))


@router.post("/validate")
async def validate(req: ValidateRequest):
    result = validate_final_price(req.final_price, req.floor)
    if not result["ok"]:
        raise HTTPException(422, detail=result["warning"])
    return result
