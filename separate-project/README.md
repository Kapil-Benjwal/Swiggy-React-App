# Separate Project - FastAPI

A minimal FastAPI project scaffold with a health endpoint.

## Quickstart

```bash
# From repo root
cd /workspace/separate-project

# (Optional) Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Endpoints

- `GET /health` -> `{ "status": "ok" }`