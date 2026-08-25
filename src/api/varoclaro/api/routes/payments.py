from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from varoclaro.core.database import get_db
from varoclaro.models import Obligation
from varoclaro.schemas.payments import (
    MonthlyBoard,
    ObligationCreate,
    ObligationRead,
    ObligationUpdate,
    PaymentStatus,
)
from varoclaro.services.payments import build_monthly_board, parse_period, toggle_payment

obligations_router = APIRouter()
payments_router = APIRouter()

DbSession = Annotated[Session, Depends(get_db)]
MonthQuery = Annotated[
    str | None,
    Query(
        pattern=r"^\d{4}-(0[1-9]|1[0-2])$",
        description="Month as YYYY-MM; defaults to the current month",
    ),
]


def _get_obligation_or_404(obligation_id: int, db: Session) -> Obligation:
    obligation = db.get(Obligation, obligation_id)
    if obligation is None:
        raise HTTPException(status_code=404, detail="Obligation not found")
    return obligation


@obligations_router.get("", response_model=list[ObligationRead])
def list_obligations(db: DbSession) -> list[Obligation]:
    return list(
        db.scalars(select(Obligation).order_by(Obligation.due_day, Obligation.name)).unique().all()
    )


@obligations_router.post("", response_model=ObligationRead, status_code=201)
def create_obligation(payload: ObligationCreate, db: DbSession) -> Obligation:
    obligation = Obligation(**payload.model_dump())
    db.add(obligation)
    db.commit()
    db.refresh(obligation)
    return obligation


@obligations_router.patch("/{obligation_id}", response_model=ObligationRead)
def update_obligation(
    obligation_id: int, payload: ObligationUpdate, db: DbSession
) -> Obligation:
    obligation = _get_obligation_or_404(obligation_id, db)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obligation, field, value)
    db.commit()
    db.refresh(obligation)
    return obligation


@obligations_router.delete("/{obligation_id}", status_code=204)
def delete_obligation(obligation_id: int, db: DbSession) -> None:
    obligation = _get_obligation_or_404(obligation_id, db)
    db.delete(obligation)
    db.commit()


@payments_router.get("/monthly", response_model=MonthlyBoard)
def monthly_board(*, month: MonthQuery = None, db: DbSession) -> dict:
    year, month_number = parse_period(month) if month else (date.today().year, date.today().month)
    return build_monthly_board(db, year, month_number)


@payments_router.post("/{obligation_id}/toggle", response_model=PaymentStatus)
def toggle_paid_status(
    obligation_id: int, *, month: MonthQuery = None, db: DbSession
) -> PaymentStatus:
    _get_obligation_or_404(obligation_id, db)
    period = month if month else f"{date.today():%Y-%m}"
    payment = toggle_payment(db, obligation_id, period)
    return PaymentStatus(
        obligation_id=payment.obligation_id,
        period=payment.period,
        paid=payment.paid,
        paid_at=payment.paid_at,
    )
