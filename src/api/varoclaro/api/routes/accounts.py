from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from varoclaro.core.database import get_db
from varoclaro.schemas.accounts import (
    AccountCreate,
    AccountRead,
    AccountUpdate,
    TransactionCreate,
    TransactionRead,
    TransactionUpdate,
)
from varoclaro.services.accounts import (
    create_account,
    create_transaction,
    delete_account,
    delete_transaction,
    get_account,
    get_transaction,
    list_accounts,
    list_transactions,
    update_account,
    update_transaction,
)

router = APIRouter()

DbSession = Annotated[Session, Depends(get_db)]


def _get_account_or_404(account_id: int, db: Session):
    account = get_account(db, account_id)
    if account is None or not account.active:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


def _get_account_any(account_id: int, db: Session):
    account = get_account(db, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


def _get_transaction_or_404(transaction_id: int, db: Session):
    transaction = get_transaction(db, transaction_id)
    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return transaction


@router.get("/accounts", response_model=list[AccountRead])
def list_all_accounts(db: DbSession) -> list:
    return list_accounts(db)


@router.post("/accounts", response_model=AccountRead, status_code=201)
def create_new_account(payload: AccountCreate, db: DbSession):
    return create_account(db, **payload.model_dump())


@router.get("/accounts/{account_id}", response_model=AccountRead)
def get_single_account(account_id: int, db: DbSession):
    return _get_account_or_404(account_id, db)


@router.patch("/accounts/{account_id}", response_model=AccountRead)
def update_existing_account(account_id: int, payload: AccountUpdate, db: DbSession):
    account = _get_account_or_404(account_id, db)
    return update_account(db, account, **payload.model_dump(exclude_unset=True))


@router.delete("/accounts/{account_id}", status_code=204)
def delete_existing_account(account_id: int, db: DbSession) -> None:
    account = _get_account_or_404(account_id, db)
    delete_account(db, account)


@router.get("/accounts/{account_id}/transactions", response_model=list[TransactionRead])
def list_account_transactions(
    account_id: int,
    *,
    start_date: Annotated[datetime | None, Query()] = None,
    end_date: Annotated[datetime | None, Query()] = None,
    db: DbSession,
) -> list:
    _get_account_any(account_id, db)
    return list_transactions(db, account_id, start_date, end_date)


@router.post("/transactions", response_model=TransactionRead, status_code=201)
def create_new_transaction(payload: TransactionCreate, db: DbSession):
    _get_account_or_404(payload.account_id, db)
    return create_transaction(db, **payload.model_dump())


@router.patch("/transactions/{transaction_id}", response_model=TransactionRead)
def update_existing_transaction(
    transaction_id: int, payload: TransactionUpdate, db: DbSession
):
    transaction = _get_transaction_or_404(transaction_id, db)
    return update_transaction(db, transaction, **payload.model_dump(exclude_unset=True))


@router.delete("/transactions/{transaction_id}", status_code=204)
def delete_existing_transaction(transaction_id: int, db: DbSession) -> None:
    transaction = _get_transaction_or_404(transaction_id, db)
    delete_transaction(db, transaction)
