# VaroClaro API

Personal finance backend for Mexico.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn varoclaro.main:app --reload --port 8000
```

## Test

```bash
pytest
```

## Lint

```bash
ruff check .
```
