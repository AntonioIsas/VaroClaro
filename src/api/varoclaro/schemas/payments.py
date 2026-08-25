from __future__ import annotations

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from varoclaro.models.obligation import ObligationCategory


class ObligationBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: ObligationCategory = Field(description="credit_card | loan | fixed | other")
    amount: float = Field(gt=0, description="Expected monthly amount in MXN")
    due_day: int = Field(ge=1, le=31, description="Day of month the payment is due")
    cut_day: int | None = Field(default=None, ge=1, le=31, description="Statement cut day (cards)")
    notes: str | None = Field(default=None, max_length=500)
    active: bool = True


class ObligationCreate(ObligationBase):
    pass


class ObligationUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    category: ObligationCategory | None = None
    amount: float | None = Field(default=None, gt=0)
    due_day: int | None = Field(default=None, ge=1, le=31)
    cut_day: int | None = Field(default=None, ge=1, le=31)
    notes: str | None = Field(default=None, max_length=500)
    active: bool | None = None


class ObligationRead(ObligationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime | None = None


class MonthlyItem(ObligationRead):
    period: str
    paid: bool
    paid_at: datetime | None = None
    overdue: bool = False
    due_date: date


class MonthlySummary(BaseModel):
    month: str
    total_due: float
    total_paid: float
    total_remaining: float
    progress: float = Field(ge=0, le=1)


class MonthlyBoard(BaseModel):
    summary: MonthlySummary
    items: list[MonthlyItem]


class PaymentStatus(BaseModel):
    obligation_id: int
    period: str
    paid: bool
    paid_at: datetime | None = None
