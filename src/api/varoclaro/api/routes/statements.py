from fastapi import APIRouter, UploadFile

from varoclaro.services.statements import parse_statement

router = APIRouter()


@router.post("/upload")
async def upload_statement(file: UploadFile) -> dict:
    transactions = await parse_statement(file)
    return {
        "filename": file.filename,
        "status": "parsed",
        "transactions": [transaction.model_dump() for transaction in transactions],
    }
