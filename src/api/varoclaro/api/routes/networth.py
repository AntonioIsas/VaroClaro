from fastapi import APIRouter

router = APIRouter()


@router.get("")
def list_networth() -> dict:
    return {"accounts": [], "total_assets_mxn": 0, "total_liabilities_mxn": 0}
