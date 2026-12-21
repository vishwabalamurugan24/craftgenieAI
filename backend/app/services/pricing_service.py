from typing import Literal

CraftType = Literal["handloom_saree", "embroidery", "jewellery", "pottery", "other"]

# Reference range agreed for the MVP: cost x 2.5 to cost x 4.
# "Cost" means material cost plus labour at the minimum wage.
RANGE_LOW = 2.5
RANGE_HIGH = 4.0

MIN_HOURLY_WAGE = 50


def suggest_price(material_cost: float, hours_worked: float, craft_type: CraftType = "other") -> dict:
    if material_cost < 0 or hours_worked < 0:
        raise ValueError("Cost and hours must be non-negative")

    labour_floor = hours_worked * MIN_HOURLY_WAGE
    absolute_floor = material_cost + labour_floor

    return {
        "floor": round(absolute_floor, 2),
        "min": round(absolute_floor * RANGE_LOW, -1),
        "max": round(absolute_floor * RANGE_HIGH, -1),
        "breakdown": {
            "material_cost": material_cost,
            "labour_floor": labour_floor,
            "hourly_wage_assumed": MIN_HOURLY_WAGE,
            "range_low": RANGE_LOW,
            "range_high": RANGE_HIGH,
        },
        "warning": None,
    }


def validate_final_price(final_price: float, floor: float) -> dict:
    if final_price < floor:
        return {
            "ok": False,
            "warning": f"Price is below your cost floor of Rs {floor}. You would lose money.",
        }
    return {"ok": True}
