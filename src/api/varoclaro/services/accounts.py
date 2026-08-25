from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from varoclaro.models.account import Account, Transaction


def list_accounts(db: Session) -> list[Account]:
    return list(
        db.scalars(
            select(Account)
            .where(Account.active.is_(True))
            .order_by(Account.type, Account.name)
        )
        .unique()
        .all()
    )


def get_account(db: Session, account_id: int) -> Account | None:
    return db.get(Account, account_id)


def create_account(db: Session, **kwargs) -> Account:
    account = Account(**kwargs)
    db.add(account)
    db.commit()
    db.refresh(account)
    return account


def update_account(db: Session, account: Account, **kwargs) -> Account:
    for field, value in kwargs.items():
        setattr(account, field, value)
    db.commit()
    db.refresh(account)
    return account


def delete_account(db: Session, account: Account) -> None:
    account.active = False
    db.commit()
    db.refresh(account)


def list_transactions(
    db: Session,
    account_id: int,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
) -> list[Transaction]:
    stmt = select(Transaction).where(Transaction.account_id == account_id)
    if start_date:
        stmt = stmt.where(Transaction.date >= start_date)
    if end_date:
        stmt = stmt.where(Transaction.date <= end_date)
    stmt = stmt.order_by(Transaction.date.desc())
    return list(db.scalars(stmt).all())


def get_transaction(db: Session, transaction_id: int) -> Transaction | None:
    return db.get(Transaction, transaction_id)


def create_transaction(db: Session, **kwargs) -> Transaction:
    transaction = Transaction(**kwargs)
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction


def update_transaction(db: Session, transaction: Transaction, **kwargs) -> Transaction:
    for field, value in kwargs.items():
        setattr(transaction, field, value)
    db.commit()
    db.refresh(transaction)
    return transaction


def delete_transaction(db: Session, transaction: Transaction) -> None:
    db.delete(transaction)
    db.commit()


def get_account_balance(db: Session, account_id: int) -> float:
    transactions = list_transactions(db, account_id)
    return round(sum(float(t.amount) for t in transactions), 2)


def get_accounts_with_balances(db: Session) -> list[dict]:
    accounts = list_accounts(db)
    result = []
    for account in accounts:
        transactions = list_transactions(db, account.id)
        balance = round(sum(float(t.amount) for t in transactions), 2)
        result.append(
            {
                "account": account,
                "balance": balance,
                "transaction_count": len(transactions),
            }
        )
    return result
