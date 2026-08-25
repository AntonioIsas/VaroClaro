from __future__ import annotations

import calendar
from datetime import UTC, date, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from varoclaro.models import Obligation, Payment


def period_key(year: int, month: int) -> str:
    return f"{year:04d}-{month:02d}"


def parse_period(period: str) -> tuple[int, int]:
    year_text, month_text = period.split("-")
    return int(year_text), int(month_text)


def clamp_due_day(year: int, month: int, day: int) -> date:
    """Resolve a due day (1-31) to a real date, clamping to the month length."""
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(day, last_day))


def get_or_create_payment(db: Session, obligation_id: int, period: str) -> Payment:
    payment = db.scalar(
        select(Payment).where(Payment.obligation_id == obligation_id, Payment.period == period)
    )
    if payment is None:
        payment = Payment(obligation_id=obligation_id, period=period, paid=False)
        db.add(payment)
        db.flush()
    return payment


def toggle_payment(db: Session, obligation_id: int, period: str) -> Payment:
    payment = get_or_create_payment(db, obligation_id, period)
    payment.paid = not payment.paid
    payment.paid_at = datetime.now(UTC) if payment.paid else None
    db.commit()
    db.refresh(payment)
    return payment


def build_monthly_board(
    db: Session, year: int, month: int, today: date | None = None
) -> dict:
    today = today or date.today()
    period = period_key(year, month)

    obligations = (
        db.scalars(
            select(Obligation)
            .where(Obligation.active.is_(True))
            .order_by(Obligation.due_day, Obligation.name)
        )
        .unique()
        .all()
    )
    payments_by_obligation = {
        payment.obligation_id: payment
        for payment in db.scalars(select(Payment).where(Payment.period == period)).all()
    }

    items: list[dict] = []
    total_due = 0.0
    total_paid = 0.0

    for obligation in obligations:
        due_date = clamp_due_day(year, month, obligation.due_day)
        payment = payments_by_obligation.get(obligation.id)
        paid = bool(payment and payment.paid)
        overdue = not paid and due_date < today
        amount = round(float(obligation.amount), 2)
        total_due += amount
        if paid:
            total_paid += amount
        items.append(
            {
                **{
                    column: getattr(obligation, column)
                    for column in (
                        "id",
                        "name",
                        "category",
                        "amount",
                        "due_day",
                        "cut_day",
                        "notes",
                        "active",
                        "created_at",
                        "updated_at",
                    )
                },
                "period": period,
                "paid": paid,
                "paid_at": payment.paid_at if payment else None,
                "overdue": overdue,
                "due_date": due_date,
            }
        )

    total_due = round(total_due, 2)
    total_paid = round(total_paid, 2)
    remaining = round(total_due - total_paid, 2)
    progress = round(total_paid / total_due, 4) if total_due > 0 else 0.0

    return {
        "summary": {
            "month": period,
            "total_due": total_due,
            "total_paid": total_paid,
            "total_remaining": remaining,
            "progress": progress,
        },
        "items": items,
    }
