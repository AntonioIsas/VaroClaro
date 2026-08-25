import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from varoclaro.core.database import Base


class ObligationCategory(enum.StrEnum):
    CREDIT_CARD = "credit_card"
    LOAN = "loan"
    FIXED = "fixed"
    OTHER = "other"


def _category_enum_values(enum_cls: type[ObligationCategory]) -> list[str]:
    return [member.value for member in enum_cls]


class Obligation(Base):
    __tablename__ = "obligations"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[ObligationCategory] = mapped_column(
        Enum(
            ObligationCategory,
            native_enum=False,
            length=20,
            values_callable=_category_enum_values,
        ),
        nullable=False,
    )
    amount: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    due_day: Mapped[int] = mapped_column(nullable=False)
    cut_day: Mapped[int | None] = mapped_column(nullable=True)
    notes: Mapped[str | None] = mapped_column(String(500), nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    payments = relationship(
        "Payment", back_populates="obligation", cascade="all, delete-orphan", passive_deletes=True
    )
