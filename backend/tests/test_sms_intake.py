import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = "sqlite:///" + _tmp + "/test.db"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.sectors import resolve_place  # noqa: E402
from app.sms_parse import parse_structured_sms  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


# ---- parser units ----------------------------------------------------------

def test_parses_full_structured_message():
    result = parse_structured_sms("NEED WATER 5 SECTOR3")
    assert result == {
        "verb": "need", "category": "water", "quantity": 5, "place": "SECTOR3",
    }


def test_parse_is_case_and_spacing_tolerant():
    assert parse_structured_sms("need medical sector 2")["category"] == "medical"
    assert parse_structured_sms("SEND FOOD SECTOR-4")["verb"] == "send"
    assert parse_structured_sms("NEED SHELTER 12 WARD 6")["place"] == "WARD6"


def test_optional_parts_default_to_none():
    result = parse_structured_sms("NEED WATER")
    assert result["quantity"] is None
    assert result["place"] is None


def test_free_text_returns_none():
    assert parse_structured_sms("building collapsed near market, people trapped") is None
    assert parse_structured_sms("NEED WATER PLEASE") is None  # trailing word breaks grammar
    assert parse_structured_sms("") is None


def test_sector_lookup_resolves_coords():
    lat, lng = resolve_place("sector 3")
    assert 23.0 < lat < 24.0 and 77.0 < lng < 78.0
    assert resolve_place(None) is None
    assert resolve_place("NOWHERE") is None


# ---- endpoint behaviour ----------------------------------------------------

def test_structured_sms_sets_category_and_resolves_location():
    resp = client.post(
        "/simulate/sms",
        json={"message": "NEED WATER 5 SECTOR3", "phone": "+911****7890"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["category"] == "water"      # free: the structured parse set it
    assert body["urgency"] is None          # classifier/coordinator still owns this
    assert 23.0 < body["lat"] < 24.0        # sector lookup filled in the location
    assert body["status"] == "new"


def test_free_text_with_coordinates_still_works():
    resp = client.post(
        "/simulate/sms",
        json={
            "message": "building collapsed near market",
            "phone": "+911****7890",
            "lat": 23.2,
            "lng": 77.4,
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["category"] is None         # falls back to the classifier
    assert body["lat"] == 23.2


def test_message_without_location_is_rejected():
    resp = client.post(
        "/simulate/sms",
        json={"message": "water needed urgently", "phone": "+911****7890"},
    )
    assert resp.status_code == 422
    assert "location missing" in resp.json()["detail"]


def test_structured_sms_with_explicit_coords_keeps_them():
    resp = client.post(
        "/simulate/sms",
        json={
            "message": "NEED MEDICAL SECTOR2",
            "phone": "+911****7890",
            "lat": 23.25,
            "lng": 77.45,
        },
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["lat"] == 23.25             # explicit coords win over the lookup
    assert body["category"] == "medical"


def test_sync_create_requires_coordinates():
    action = {
        "client_id": "0123456789abcdef",
        "kind": "create_ticket",
        "payload": {"message": "NEED WATER", "phone": "+911****7890"},
    }
    resp = client.post("/sync", json={"actions": [action]}).json()
    assert resp["accepted"] == []
    assert resp["rejected"][0]["reason"] == "location missing: lat and lng required"
