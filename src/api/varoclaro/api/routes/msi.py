from fastapi import APIRouter

router = APIRouter()


@router.get("")
def list_msi() -> dict:
    return {"installments": []}
