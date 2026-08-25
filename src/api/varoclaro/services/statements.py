from __future__ import annotations

import csv
import re
from io import BytesIO, StringIO

from fastapi import UploadFile
from pypdf import PdfReader

from varoclaro.schemas.statements import StatementTransaction

DATE_KEYS = ["date", "transaction date", "fecha", "fecha de operación"]
DESCRIPTION_KEYS = ["description", "detail", "descripcion", "concepto", "payee"]
AMOUNT_KEYS = ["amount", "monto", "importe", "valor", "amount (mxn)"]
TYPE_KEYS = ["type", "transaction type", "tipo", "debit/credit", "cargo/abono"]

DATE_AMOUNT_LINE_RE = re.compile(
    r"^(?P<date>\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\s+(?P<description>.+?)\s+(?P<amount>[-\d.,()]+)\s*$"
)
MONTH_DAY_AMOUNT_RE = re.compile(
    r"^(?P<day>\d{1,2})\s+(?P<month>[A-Za-z]{3,})\s+(?P<description>.+?)\s+(?P<amount>[-\d.,()]+)\s*$",
    re.IGNORECASE,
)
AMOUNT_LINE_RE = re.compile(r"^(?P<description>.+?)\s+(?P<amount>[-\d.,()]+)\s*$")

SPANISH_MONTHS = {
    "ene": "01",
    "feb": "02",
    "mar": "03",
    "abr": "04",
    "may": "05",
    "jun": "06",
    "jul": "07",
    "ago": "08",
    "sep": "09",
    "oct": "10",
    "nov": "11",
    "dic": "12",
}


async def parse_statement(file: UploadFile) -> list[StatementTransaction]:
    contents = await file.read()
    filename = file.filename.lower()

    if filename.endswith(".pdf"):
        return parse_statement_pdf(contents)
    if filename.endswith(".csv"):
        return parse_statement_csv(contents)
    if filename.endswith(".txt"):
        return parse_statement_text(contents.decode("utf-8", errors="ignore"))

    raise ValueError("Unsupported statement format. Upload a PDF or CSV file.")


def parse_statement_pdf(file_bytes: bytes) -> list[StatementTransaction]:
    text = extract_text_from_pdf(file_bytes)
    return parse_statement_text(text)


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(BytesIO(file_bytes))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages)


def parse_statement_csv(file_bytes: bytes) -> list[StatementTransaction]:
    csv_text = decode_text(file_bytes)
    reader = csv.DictReader(StringIO(csv_text))
    if reader.fieldnames is None:
        raise ValueError("CSV file is missing headers.")

    normalized_to_header = {
        header.strip().lower(): header for header in reader.fieldnames if header is not None
    }
    headers = list(normalized_to_header.keys())
    date_key = find_key(headers, DATE_KEYS)
    desc_key = find_key(headers, DESCRIPTION_KEYS)
    amount_key = find_key(headers, AMOUNT_KEYS)
    type_key = find_key(headers, TYPE_KEYS)

    transactions: list[StatementTransaction] = []
    for row in reader:
        normalized_row = {
            key.strip().lower(): (value or "") for key, value in row.items() if key is not None
        }
        raw_line = ", ".join(value for value in normalized_row.values())
        date = normalized_row.get(date_key, "").strip() if date_key else ""
        description = normalized_row.get(desc_key, "").strip() if desc_key else ""
        amount_raw = normalized_row.get(amount_key, "").strip() if amount_key else ""
        type_raw = normalized_row.get(type_key, "").strip() if type_key else ""

        if not amount_raw and len(normalized_row) > 0:
            amount_raw = next(
                (
                    value.strip()
                    for value in normalized_row.values()
                    if value and any(ch.isdigit() for ch in value)
                ),
                "",
            )

        if not amount_raw:
            continue

        amount = parse_amount(amount_raw)
        transaction_type = infer_transaction_type(amount, type_raw)

        transaction = StatementTransaction(
            date=date or "",
            description=description or raw_line,
            amount=amount,
            transaction_type=transaction_type,
            category=None,
            raw_line=raw_line,
        )
        transactions.append(transaction)

    return transactions


def parse_statement_text(text: str) -> list[StatementTransaction]:
    transactions: list[StatementTransaction] = []
    current_date: str | None = None

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        transaction = parse_line_to_transaction(line, current_date)
        if transaction:
            current_date = transaction.date or current_date
            transactions.append(transaction)

    return transactions


def parse_line_to_transaction(line: str, current_date: str | None) -> StatementTransaction | None:
    match = DATE_AMOUNT_LINE_RE.match(line)
    if match and not is_header_line(line):
        date = match.group("date")
        description = match.group("description").strip()
        amount = parse_amount(match.group("amount"))
        transaction_type = infer_transaction_type(amount, "")
        return StatementTransaction(
            date=date,
            description=description,
            amount=amount,
            transaction_type=transaction_type,
            category=None,
            raw_line=line,
        )

    match = MONTH_DAY_AMOUNT_RE.match(line)
    if match and not is_header_line(line):
        month_text = match.group("month").lower()[:3]
        month = SPANISH_MONTHS.get(month_text, month_text)
        date = f"{match.group('day').zfill(2)}/{month}"
        description = match.group("description").strip()
        amount = parse_amount(match.group("amount"))
        transaction_type = infer_transaction_type(amount, "")
        return StatementTransaction(
            date=date,
            description=description,
            amount=amount,
            transaction_type=transaction_type,
            category=None,
            raw_line=line,
        )

    if current_date:
        match = AMOUNT_LINE_RE.match(line)
        if match and not is_header_line(line):
            description = match.group("description").strip()
            amount = parse_amount(match.group("amount"))
            transaction_type = infer_transaction_type(amount, "")
            return StatementTransaction(
                date=current_date,
                description=description,
                amount=amount,
                transaction_type=transaction_type,
                category=None,
                raw_line=line,
            )

    return None


def is_header_line(line: str) -> bool:
    normalized = line.lower()
    return any(keyword in normalized for keyword in [
        "fecha",
        "concepto",
        "detalle",
        "saldo",
        "importe",
        "movimientos",
        "estado de cuenta",
        "pagina",
        "fecha limite",
    ])


def decode_text(file_bytes: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "latin-1", "cp1252"):
        try:
            return file_bytes.decode(encoding)
        except UnicodeDecodeError:
            continue
    return file_bytes.decode("utf-8", errors="ignore")


def find_key(headers: list[str], candidates: list[str]) -> str | None:
    lower_headers = [header.lower() for header in headers]
    for candidate in candidates:
        if candidate in lower_headers:
            return headers[lower_headers.index(candidate)]
    return None


def parse_amount(raw_value: str) -> float:
    value = raw_value.strip().replace(" ", "")
    if value.startswith("(") and value.endswith(")"):
        value = f"-{value[1:-1]}"
    value = value.replace("$", "")
    if value.count(",") > 1 and value.count(".") == 1:
        value = value.replace(",", "")
    elif value.count(",") == 1 and value.count(".") == 0:
        value = value.replace(",", ".")
    value = re.sub(r"[^0-9.\-]", "", value)
    try:
        return float(value)
    except ValueError:
        return 0.0


def infer_transaction_type(amount: float, type_hint: str) -> str:
    type_hint = type_hint.lower()
    if "credit" in type_hint or "abono" in type_hint or amount > 0:
        return "credit"
    if "debit" in type_hint or "cargo" in type_hint or amount < 0:
        return "debit"
    return "credit" if amount >= 0 else "debit"
