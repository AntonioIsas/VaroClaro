from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from varoclaro.models.account import AccountType, TransactionType


class AccountBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    type: AccountType = Field(description="credit_card | debit_card | loan | cash")
    currency: str = Field(default="MXN", min_length=3, max_length=3)
    active: bool = True
    notes: str | None = Field(default=None, max_length=500)


class AccountCreate(AccountBase):
    pass


class AccountUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    type: AccountType | None = None
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    active: bool | None = None
    notes: str | None = Field(default=None, max_length=500)


class AccountRead(AccountBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime | None = None


class TransactionBase(BaseModel):
    account_id: int
    date: datetime
    description: str = Field(min_length=1, max_length=200)
    amount: float = Field(description="Positive for income, negative for expense")
    type: TransactionType = Field(description="income | expense | transfer")
    category: str | None = Field(default=None, max_length=60)
    notes: str | None = Field(default=None, max_length=500)


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    date: datetime | None = None
    description: str | None = Field(default=None, min_length=1, max_length=200)
    amount: float | None = None
    type: TransactionType | None = None
    category: str | None = Field(default=None, max_length=60)
    notes: str | None = Field(default=None, max_length=500)


class TransactionRead(TransactionBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime | None = None
