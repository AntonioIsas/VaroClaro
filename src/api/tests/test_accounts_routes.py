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


def _create_account(client: TestClient, **overrides) -> dict:
    payload = {
        "name": "Tarjeta BBVA",
        "type": "credit_card",
        "currency": "MXN",
    }
    payload.update(overrides)
    response = client.post("/accounts", json=payload)
    assert response.status_code == 201
    return response.json()


def _create_transaction(client: TestClient, account_id: int, **overrides) -> dict:
    payload = {
        "account_id": account_id,
        "date": "2026-08-25T10:00:00",
        "description": "Compra en super",
        "amount": -350.50,
        "type": "expense",
    }
    payload.update(overrides)
    response = client.post("/transactions", json=payload)
    assert response.status_code == 201
    return response.json()


def test_account_crud_roundtrip(client: TestClient) -> None:
    created = _create_account(client)
    assert created["id"] > 0
    assert created["type"] == "credit_card"
    assert created["active"] is True

    listed = client.get("/accounts").json()
    assert [item["name"] for item in listed] == ["Tarjeta BBVA"]

    updated = client.patch(f"/accounts/{created['id']}", json={"name": "Tarjeta BBVA Platinum"})
    assert updated.status_code == 200
    assert updated.json()["name"] == "Tarjeta BBVA Platinum"

    deleted = client.delete(f"/accounts/{created['id']}")
    assert deleted.status_code == 204

    listed = client.get("/accounts").json()
    assert len(listed) == 0

    assert client.get(f"/accounts/{created['id']}").status_code == 404


def test_create_account_validation(client: TestClient) -> None:
    empty_name = {"name": "", "type": "credit_card"}
    bad_type = {"name": "X", "type": "crypto"}

    for payload in (empty_name, bad_type):
        assert client.post("/accounts", json=payload).status_code == 422


def test_transaction_crud_roundtrip(client: TestClient) -> None:
    account = _create_account(client, name="Efectivo", type="cash")

    created = _create_transaction(
        client, account["id"], amount=5000.0, type="income",
        description="Depósito inicial",
    )
    assert created["id"] > 0
    assert created["amount"] == 5000.0

    listed = client.get(f"/accounts/{account['id']}/transactions").json()
    assert len(listed) == 1
    assert listed[0]["description"] == "Depósito inicial"

    updated = client.patch(
        f"/transactions/{created['id']}",
        json={"description": "Depósito inicial - efectivo"},
    )
    assert updated.status_code == 200
    assert updated.json()["description"] == "Depósito inicial - efectivo"

    deleted = client.delete(f"/transactions/{created['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/accounts/{account['id']}/transactions").json() == []


def test_create_transaction_invalid_account(client: TestClient) -> None:
    payload = {
        "account_id": 999,
        "date": "2026-08-25T10:00:00",
        "description": "Test",
        "amount": 100,
        "type": "income",
    }
    assert client.post("/transactions", json=payload).status_code == 404


def test_soft_delete_account_preserves_transactions(client: TestClient) -> None:
    account = _create_account(client, name="Cuenta con historial", type="debit_card")
    _create_transaction(client, account["id"], amount=1000, type="income", description="Ingreso")

    client.delete(f"/accounts/{account['id']}")

    assert client.get(f"/accounts/{account['id']}").status_code == 404

    transactions = client.get(f"/accounts/{account['id']}/transactions").json()
    assert len(transactions) == 1


def test_list_accounts_excludes_inactive(client: TestClient) -> None:
    _create_account(client, name="Activa", type="cash")
    inactive = _create_account(client, name="Inactiva", type="cash")
    client.delete(f"/accounts/{inactive['id']}")

    listed = client.get("/accounts").json()
    assert len(listed) == 1
    assert listed[0]["name"] == "Activa"


def test_account_validation(client: TestClient) -> None:
    assert client.post("/accounts", json={"name": "", "type": "cash"}).status_code == 422
    assert client.post("/accounts", json={"name": "X", "type": "crypto"}).status_code == 422


def test_transaction_list_with_date_filter(client: TestClient) -> None:
    account = _create_account(client, name="Filtro", type="cash")
    _create_transaction(
        client, account["id"], date="2026-07-01T10:00:00",
        amount=100, type="income", description="Julio",
    )
    _create_transaction(
        client, account["id"], date="2026-08-15T10:00:00",
        amount=200, type="income", description="Agosto",
    )

    august_only = client.get(
        f"/accounts/{account['id']}/transactions",
        params={"start_date": "2026-08-01T00:00:00", "end_date": "2026-08-31T23:59:59"},
    ).json()
    assert len(august_only) == 1
    assert august_only[0]["description"] == "Agosto"
