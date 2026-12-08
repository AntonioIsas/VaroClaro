from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class MsiInstallment:
    purchase_date: date
    total: float
    months: int
    current_month: int
    monthly_amount: float

    @property
    def remaining_months(self) -> int:
        return max(0, self.months - self.current_month)

    @property
    def remaining_total(self) -> float:
        # monthly_amount is rounded to cents, so the last installment absorbs
        # the leftover cents and the payments add up to the purchase total.
        if self.remaining_months == 0:
            return 0.0
        paid = self.current_month * self.monthly_amount
        return round(self.total - paid, 2)


def prorate_msi(
    purchase_date: date, total: float, months: int, current_month: int
) -> MsiInstallment:
    """Prorate a Meses Sin Intereses purchase to the current statement month."""
    monthly_amount = round(total / months, 2)
    return MsiInstallment(
        purchase_date=purchase_date,
        total=total,
        months=months,
        current_month=current_month,
        monthly_amount=monthly_amount,
    )
