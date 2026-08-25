from datetime import date

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from varoclaro.core.database import Base
from varoclaro.models import Obligation, ObligationCategory, Payment
from varoclaro.services.payments import (
    build_monthly_board,
    clamp_due_day,
    parse_period,
    period_key,
    toggle_payment,
)


@pytest.fixture
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


def test_period_key_and_parse() -> None:
    assert period_key(2026, 8) == "2026-08"
    assert parse_period("2026-08") == (2026, 8)


def test_clamp_due_day() -> None:
    assert clamp_due_day(2026, 1, 31) == date(2026, 1, 31)
    assert clamp_due_day(2026, 2, 31) == date(2026, 2, 28)
    assert clamp_due_day(2024, 2, 31) == date(2024, 2, 29)
    assert clamp_due_day(2026, 4, 31) == date(2026, 4, 30)


def test_toggle_payment_creates_and_flips(db_session) -> None:
    obligation = Obligation(
        name="Tarjeta BBVA",
        category=ObligationCategory.CREDIT_CARD,
        amount=3500.0,
        due_day=15,
        cut_day=5,
    )
    db_session.add(obligation)
    db_session.commit()

    payment = toggle_payment(db_session, obligation.id, "2026-08")
    assert payment.paid is True
    assert payment.paid_at is not None

    payment = toggle_payment(db_session, obligation.id, "2026-08")
    assert payment.paid is False
    assert payment.paid_at is None


def test_build_monthly_board_summary(db_session) -> None:
    db_session.add_all(
        [
            Obligation(name="Renta", category=ObligationCategory.FIXED, amount=10000.0, due_day=1),
            Obligation(
                name="Tarjeta Nu",
                category=ObligationCategory.CREDIT_CARD,
                amount=2500.0,
                due_day=10,
                cut_day=3,
            ),
            Obligation(
                name="Préstamo auto", category=ObligationCategory.LOAN, amount=4800.0, due_day=20
            ),
            Obligation(
                name="Inactivo",
                category=ObligationCategory.OTHER,
                amount=999.0,
                due_day=5,
                active=False,
            ),
        ]
    )
    db_session.commit()

    loan = db_session.query(Obligation).filter_by(name="Préstamo auto").one()
    toggle_payment(db_session, loan.id, "2026-08")

    board = build_monthly_board(db_session, 2026, 8, today=date(2026, 8, 15))

    assert board["summary"]["month"] == "2026-08"
    assert board["summary"]["total_due"] == pytest.approx(17300.0)
    assert board["summary"]["total_paid"] == pytest.approx(4800.0)
    assert board["summary"]["total_remaining"] == pytest.approx(12500.0)
    assert board["summary"]["progress"] == pytest.approx(round(4800.0 / 17300.0, 4))

    items = {item["name"]: item for item in board["items"]}
    assert len(items) == 3
    assert [item["due_day"] for item in board["items"]] == [1, 10, 20]

    assert items["Tarjeta Nu"]["overdue"] is True
    assert items["Renta"]["paid"] is False
    assert items["Préstamo auto"]["paid"] is True
    assert items["Préstamo auto"]["overdue"] is False
    assert items["Tarjeta Nu"]["cut_day"] == 3


def test_build_monthly_board_empty(db_session) -> None:
    board = build_monthly_board(db_session, 2026, 9)
    assert board["summary"]["total_due"] == 0.0
    assert board["summary"]["progress"] == 0.0
    assert board["items"] == []


def test_payments_unique_per_period(db_session) -> None:
    obligation = Obligation(
        name="Internet", category=ObligationCategory.FIXED, amount=599.0, due_day=7
    )
    db_session.add(obligation)
    db_session.commit()

    toggle_payment(db_session, obligation.id, "2026-08")
    rows = db_session.query(Payment).all()
    assert len(rows) == 1
