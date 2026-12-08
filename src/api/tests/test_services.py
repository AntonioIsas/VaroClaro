from datetime import date

from varoclaro.services.budget import BudgetEngine
from varoclaro.services.msi import prorate_msi


def test_budget_engine_502020() -> None:
    engine = BudgetEngine(monthly_income=10_000)
    assert engine.targets() == {
        "needs": 5_000.0,
        "wants": 3_000.0,
        "savings": 2_000.0,
    }


def test_budget_engine_status() -> None:
    engine = BudgetEngine(monthly_income=10_000)
    status = engine.status(needs=4_000, wants=3_500, savings=1_500)
    assert status["remaining"]["needs"] == 1_000.0
    assert status["remaining"]["wants"] == -500.0


def test_prorate_msi() -> None:
    inst = prorate_msi(
        purchase_date=date(2026, 1, 15),
        total=12_000,
        months=12,
        current_month=3,
    )
    assert inst.monthly_amount == 1_000.0
    assert inst.remaining_months == 9
    assert inst.remaining_total == 9_000.0


def test_prorate_msi_uneven_split_keeps_total() -> None:
    inst = prorate_msi(
        purchase_date=date(2026, 1, 15),
        total=1_000,
        months=3,
        current_month=0,
    )
    assert inst.monthly_amount == 333.33
    assert inst.remaining_total == 1_000.0

    last = prorate_msi(
        purchase_date=date(2026, 1, 15),
        total=1_000,
        months=3,
        current_month=2,
    )
    assert last.remaining_total == 333.34

    done = prorate_msi(
        purchase_date=date(2026, 1, 15),
        total=1_000,
        months=3,
        current_month=3,
    )
    assert done.remaining_total == 0.0
