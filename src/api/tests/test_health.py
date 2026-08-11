import pytest
from fastapi.testclient import TestClient

from varoclaro.main import app


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_health(client: TestClient) -> None:
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["app"] == "VaroClaro API"


def test_api_router_prefixes(client: TestClient) -> None:
    for path in ["/networth", "/budgets", "/msi", "/statements/upload"]:
        assert client.get(path).status_code in (200, 405)
