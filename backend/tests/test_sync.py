import os
import tempfile
import uuid

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = "sqlite:///" + _tmp + "/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)

TICKET_PAYLOAD = {
    "message": "NEED WATER SECTOR 3",
    "phone": "+911****7890",
    "lat": 23.21,
    "lng": 77.41,
}


def _create_action(client_id=None, **overrides):
    payload = {**TICKET_PAYLOAD, **overrides}
    action = {"client_id": client_id or str(uuid.uuid4()), "kind": "create_ticket", "payload": payload}
    return action


def _status_action(client_id, ticket_id, status):
    return {
        "client_id": client_id,
        "kind": "update_status",
        "payload": {"ticket_id": ticket_id, "status": status},
    }


def test_create_via_sync_returns_v2_fields():
    action = _create_action()
    resp = client.post("/sync", json={"actions": [action]})
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["accepted"]) == 1
    assert body["duplicates"] == []
    ticket = client.get(f"/requests/{body['accepted'][0]}").json()
    assert ticket["client_id"] == action["client_id"]
    assert ticket["version"] == 1
    assert ticket["updated_at"]
    assert ticket["status"] == "new"


def test_duplicate_resend_is_not_created_twice():
    client_id = str(uuid.uuid4())
    first = client.post("/sync", json={"actions": [_create_action(client_id)]}).json()
    second = client.post("/sync", json={"actions": [_create_action(client_id)]}).json()
    assert len(first["accepted"]) == 1
    assert second["accepted"] == []
    assert second["duplicates"] == [client_id]
    listing = client.get("/requests").json()["tickets"]
    assert sum(1 for t in listing if t["client_id"] == client_id) == 1


def test_out_of_order_status_is_rejected():
    created = client.post("/sync", json={"actions": [_create_action()]}).json()
    ticket_id = created["accepted"][0]
    # new -> assigned -> flagged: the backward step must fail
    fwd = client.post(
        "/sync",
        json={"actions": [_status_action(str(uuid.uuid4()), ticket_id, "assigned")]},
    ).json()
    assert fwd["accepted"] == [ticket_id]
    back = client.post(
        "/sync",
        json={"actions": [_status_action(str(uuid.uuid4()), ticket_id, "flagged")]},
    ).json()
    assert back["accepted"] == []
    assert back["rejected"][0]["reason"].startswith("status can only move forward")
    assert client.get(f"/requests/{ticket_id}").json()["status"] == "assigned"


def test_bad_payload_is_rejected_without_sinking_the_batch():
    bad = _create_action()
    bad["payload"] = {"message": "", "phone": "1", "lat": 999, "lng": 999}
    good = _create_action()
    resp = client.post("/sync", json={"actions": [bad, good]}).json()
    assert len(resp["rejected"]) == 1
    assert resp["rejected"][0]["client_id"] == bad["client_id"]
    assert len(resp["accepted"]) == 1  # the good one went through


def test_status_update_for_missing_ticket_is_rejected():
    resp = client.post(
        "/sync",
        json={"actions": [_status_action(str(uuid.uuid4()), 99999, "verified")]},
    ).json()
    assert resp["rejected"][0]["reason"] == "ticket not found"


def test_patch_status_backward_returns_409():
    created = client.post("/simulate/sms", json=TICKET_PAYLOAD).json()
    ticket_id = created["id"]
    assert client.patch(f"/requests/{ticket_id}", json={"status": "verified"}).status_code == 200
    resp = client.patch(f"/requests/{ticket_id}", json={"status": "new"})
    assert resp.status_code == 409


def test_patch_bumps_version_and_updated_at():
    created = client.post("/simulate/sms", json=TICKET_PAYLOAD).json()
    ticket_id = created["id"]
    assert created["version"] == 1
    updated = client.patch(f"/requests/{ticket_id}", json={"status": "flagged"}).json()
    assert updated["version"] == 2
    assert updated["updated_at"] >= created["created_at"]


def test_simulate_sms_idempotent_when_client_names_it():
    client_id = str(uuid.uuid4())
    first = client.post("/simulate/sms", json={**TICKET_PAYLOAD, "client_id": client_id})
    assert first.status_code == 201
    retry = client.post("/simulate/sms", json={**TICKET_PAYLOAD, "client_id": client_id})
    assert retry.status_code == 200
    assert retry.json()["id"] == first.json()["id"]
    listing = client.get("/requests").json()["tickets"]
    assert sum(1 for t in listing if t["client_id"] == client_id) == 1


def test_simulate_sms_without_client_id_still_works():
    resp = client.post("/simulate/sms", json=TICKET_PAYLOAD)
    assert resp.status_code == 201
    body = resp.json()
    # server generated a client_id and carried it into the response
    assert len(body["client_id"]) == 36
