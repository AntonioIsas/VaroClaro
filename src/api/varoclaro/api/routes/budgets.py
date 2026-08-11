from fastapi import APIRouter

router = APIRouter()


@router.get("")
def list_budgets() -> dict:
    return {"plans": []}
