from fastapi import APIRouter

from varoclaro.api.routes import budgets, health, msi, networth, payments, statements

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(networth.router, prefix="/networth", tags=["networth"])
api_router.include_router(budgets.router, prefix="/budgets", tags=["budgets"])
api_router.include_router(msi.router, prefix="/msi", tags=["msi"])
api_router.include_router(statements.router, prefix="/statements", tags=["statements"])
api_router.include_router(payments.obligations_router, prefix="/obligations", tags=["payments"])
api_router.include_router(payments.payments_router, prefix="/payments", tags=["payments"])
