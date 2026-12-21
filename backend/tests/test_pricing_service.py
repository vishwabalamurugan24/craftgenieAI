import pytest

from app.services.pricing_service import suggest_price, validate_final_price


def test_floor_is_material_plus_labour():
    result = suggest_price(material_cost=200, hours_worked=4)
    assert result["floor"] == 400
    assert result["breakdown"]["labour_floor"] == 200


def test_reference_range_is_2_5x_to_4x():
    result = suggest_price(material_cost=100, hours_worked=2)
    assert result["min"] == 500
    assert result["max"] == 800


def test_negative_input_is_rejected():
    with pytest.raises(ValueError):
        suggest_price(material_cost=-1, hours_worked=2)


def test_price_below_floor_is_not_ok():
    assert validate_final_price(final_price=300, floor=400)["ok"] is False


def test_price_above_floor_is_ok():
    assert validate_final_price(final_price=500, floor=400)["ok"] is True
