import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = "sqlite:///" + _tmp + "/test.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)

TICKET_PAYLOAD = {
    "message": "NEED MEDICAL SECTOR 2",
    "phone": "+911****7890",
    "lat": 23.19,
    "lng": 77.43,
}


def _make_volunteer(name="Asha"):
    return client.post(
        "/volunteers",
        json={"name": name, "phone": "+919****0001", "skills": "first-aid"},
    ).json()


def test_create_volunteer():
    resp = client.post(
        "/volunteers",
        json={"name": "Ravi", "phone": "+919****0002", "skills": "water-distribution"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["id"] >= 1
    assert body["name"] == "Ravi"


def test_assignment_and_task_list_roundtrip():
    volunteer = _make_volunteer()
    ticket = client.post("/simulate/sms", json=TICKET_PAYLOAD).json()

    resp = client.post(
        "/assignments", json={"ticket_id": ticket["id"], "volunteer_id": volunteer["id"]}
    )
    assert resp.status_code == 201
    assignment = resp.json()
    assert assignment["status"] == "pending"

    tasks = client.get(f"/volunteers/{volunteer['id']}/tasks")
    assert tasks.status_code == 200
    tasks = tasks.json()
    assert len(tasks) == 1
    assert tasks[0]["assignment_id"] == assignment["id"]
    assert tasks[0]["assignment_status"] == "pending"
    assert tasks[0]["ticket_id"] == ticket["id"]
    assert tasks[0]["text"] == TICKET_PAYLOAD["message"]
    assert tasks[0]["ticket_status"] == "new"
    assert tasks[0]["lat"] == TICKET_PAYLOAD["lat"]


def test_assignment_with_missing_ticket_or_volunteer_is_404():
    volunteer = _make_volunteer()
    assert (
        client.post("/assignments", json={"ticket_id": 9999, "volunteer_id": volunteer["id"]}).status_code
        == 404
    )
    assert (
        client.post("/assignments", json={"ticket_id": 1, "volunteer_id": 9999}).status_code
        == 404
    )


def test_tasks_for_unknown_volunteer_is_404():
    assert client.get("/volunteers/9999/tasks").status_code == 404


def test_volunteer_moves_assignment_forward():
    volunteer = _make_volunteer()
    ticket = client.post("/simulate/sms", json=TICKET_PAYLOAD).json()
    assignment = client.post(
        "/assignments", json={"ticket_id": ticket["id"], "volunteer_id": volunteer["id"]}
    ).json()
    resp = client.patch(f"/assignments/{assignment['id']}", json={"status": "accepted"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"
    tasks = client.get(f"/volunteers/{volunteer['id']}/tasks").json()
    assert tasks[0]["assignment_status"] == "accepted"
