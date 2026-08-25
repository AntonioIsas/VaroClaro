from __future__ import annotations

from pydantic import BaseModel, Field


class StatementTransaction(BaseModel):
    date: str = Field(..., description="Transaction date in parsed or ISO format")
    description: str = Field(..., description="Transaction description or payee")
    amount: float = Field(..., description="Transaction amount")
    transaction_type: str = Field(..., description="Debit or credit")
    category: str | None = Field(None, description="Optional inferred category")
    raw_line: str | None = Field(None, description="Original source line or row text")
