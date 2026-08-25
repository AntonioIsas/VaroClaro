import asyncio
from io import BytesIO
from pathlib import Path

import pytest
from fastapi import UploadFile
from fastapi.testclient import TestClient

from varoclaro.main import app
from varoclaro.services.statements import parse_statement


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_parse_statement_csv() -> None:
    csv_content = (
        b"Date,Description,Amount\n"
        b"05/12/2026,Payment to Service,-1200.50\n"
        b"06/12/2026,Salary,2500.00\n"
    )
    upload = UploadFile(file=BytesIO(csv_content), filename="statement.csv")
    transactions = asyncio.run(parse_statement(upload))

    assert len(transactions) == 2
    assert transactions[0].date == "05/12/2026"
    assert transactions[0].description == "Payment to Service"
    assert transactions[0].amount == -1200.5
    assert transactions[0].transaction_type == "debit"
    assert transactions[1].transaction_type == "credit"


def test_upload_statement_route_csv(client: TestClient) -> None:
    csv_content = (
        b"Date,Description,Amount\n"
        b"05/12/2026,Payment to Service,-1200.50\n"
        b"06/12/2026,Salary,2500.00\n"
    )
    response = client.post(
        "/statements/upload",
        files={"file": ("statement.csv", csv_content, "text/csv")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "parsed"
    assert body["filename"] == "statement.csv"
    assert len(body["transactions"]) == 2
    assert body["transactions"][0]["transaction_type"] == "debit"


def test_parse_sample_hsbc_statement() -> None:
    sample_path = Path("tests/data/hsbc-2024-04-12_Estado de cuenta.pdf")
    content = sample_path.read_bytes()
    upload = UploadFile(file=BytesIO(content), filename=sample_path.name)
    transactions = asyncio.run(parse_statement(upload))

    for x in transactions:
        print(x)

    assert len(transactions) > 0
    assert any(tx.amount != 0 for tx in transactions)
    assert any("MAR" in tx.raw_line.upper() or "ABR" in tx.raw_line.upper() for tx in transactions)
