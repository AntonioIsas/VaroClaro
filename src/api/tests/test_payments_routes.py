import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from varoclaro.core.database import Base, get_db
from varoclaro.main import app


@pytest.fixture
def client() -> TestClient:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    engine.dispose()


def _create_obligation(client: TestClient, **overrides) -> dict:
    payload = {
        "name": "Tarjeta BBVA",
        "category": "credit_card",
        "amount": 3500.0,
        "due_day": 15,
        "cut_day": 5,
    }
    payload.update(overrides)
    response = client.post("/obligations", json=payload)
    assert response.status_code == 201
    return response.json()


def test_obligation_crud_roundtrip(client: TestClient) -> None:
    created = _create_obligation(client)
    assert created["id"] > 0
    assert created["category"] == "credit_card"
    assert created["active"] is True

    listed = client.get("/obligations").json()
    assert [item["name"] for item in listed] == ["Tarjeta BBVA"]

    updated = client.patch(f"/obligations/{created['id']}", json={"amount": 4100.5, "due_day": 20})
    assert updated.status_code == 200
    assert updated.json()["amount"] == 4100.5
    assert updated.json()["due_day"] == 20

    deleted = client.delete(f"/obligations/{created['id']}")
    assert deleted.status_code == 204
    assert client.get("/obligations").json() == []
    assert client.patch(f"/obligations/{created['id']}", json={"amount": 1}).status_code == 404


def test_create_obligation_validation(client: TestClient) -> None:
    empty_name = {"name": "", "category": "fixed", "amount": 1, "due_day": 1}
    negative_amount = {"name": "X", "category": "fixed", "amount": -5, "due_day": 1}
    bad_due_day = {"name": "X", "category": "fixed", "amount": 10, "due_day": 32}
    bad_category = {"name": "X", "category": "crypto", "amount": 10, "due_day": 1}

    for payload in (empty_name, negative_amount, bad_due_day, bad_category):
        assert client.post("/obligations", json=payload).status_code == 422


def test_monthly_board_and_toggle(client: TestClient) -> None:
    created = _create_obligation(
        client, name="Renta", category="fixed", amount=10000, due_day=1, cut_day=None
    )

    board = client.get("/payments/monthly?month=2026-08").json()
    assert board["summary"]["month"] == "2026-08"
    assert board["summary"]["total_due"] == pytest.approx(10000.0)
    assert board["summary"]["total_paid"] == pytest.approx(0.0)
    item = board["items"][0]
    assert item["paid"] is False
    assert item["due_date"] == "2026-08-01"

    toggled = client.post(f"/payments/{created['id']}/toggle?month=2026-08")
    assert toggled.status_code == 200
    body = toggled.json()
    assert body["paid"] is True
    assert body["period"] == "2026-08"
    assert body["paid_at"] is not None

    board = client.get("/payments/monthly?month=2026-08").json()
    assert board["summary"]["total_paid"] == pytest.approx(10000.0)
    assert board["summary"]["total_remaining"] == pytest.approx(0.0)
    assert board["summary"]["progress"] == pytest.approx(1.0)

    untoggled = client.post(f"/payments/{created['id']}/toggle?month=2026-08")
    assert untoggled.json()["paid"] is False

    other_month = client.get("/payments/monthly?month=2026-09").json()
    assert other_month["items"][0]["paid"] is False


def test_monthly_board_rejects_bad_month(client: TestClient) -> None:
    assert client.get("/payments/monthly?month=2026-13").status_code == 422
    assert client.get("/payments/monthly?month=nope").status_code == 422


def test_toggle_missing_obligation_returns_404(client: TestClient) -> None:
    assert client.post("/payments/999/toggle?month=2026-08").status_code == 404
