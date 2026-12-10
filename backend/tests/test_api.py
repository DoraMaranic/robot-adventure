from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_list_levels():
    response = client.get("/api/levels")
    assert response.status_code == 200
    assert len(response.json()) >= 1


def test_level_not_found():
    response = client.get("/api/levels/9999")
    assert response.status_code == 404
