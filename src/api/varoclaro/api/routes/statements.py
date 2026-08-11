from fastapi import APIRouter, UploadFile

router = APIRouter()


@router.post("/upload")
async def upload_statement(file: UploadFile) -> dict:
    return {"filename": file.filename, "status": "pending", "transactions": []}
