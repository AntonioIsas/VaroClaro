from dataclasses import dataclass


@dataclass(frozen=True)
class BudgetRule:
    needs: float = 0.50
    wants: float = 0.30
    savings: float = 0.20


DEFAULT_RULE = BudgetRule()


class BudgetEngine:
    """Maps real income vs actual expenses against the 50/30/20 rule."""

    def __init__(self, monthly_income: float, rule: BudgetRule = DEFAULT_RULE):
        self.monthly_income = monthly_income
        self.rule = rule

    def targets(self) -> dict[str, float]:
        return {
            "needs": round(self.monthly_income * self.rule.needs, 2),
            "wants": round(self.monthly_income * self.rule.wants, 2),
            "savings": round(self.monthly_income * self.rule.savings, 2),
        }

    def status(self, needs: float, wants: float, savings: float) -> dict:
        targets = self.targets()
        return {
            "targets": targets,
            "spent": {
                "needs": needs,
                "wants": wants,
                "savings": savings,
            },
            "remaining": {
                "needs": round(targets["needs"] - needs, 2),
                "wants": round(targets["wants"] - wants, 2),
                "savings": round(targets["savings"] - savings, 2),
            },
        }
