# Budgey backend

A stateless FastAPI service: no database, no accounts, no stored photos.

## Run

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0
```

API docs: http://localhost:8000/docs

## Test

```bash
pytest
python -m tests.backtest_forecast   # scores the forecast on made-up data
```

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Status, version and classifier name |
| POST | `/v1/classify` | Photo (`file`, up to 5 MB) to category and confidence |
| POST | `/v1/match` | Compares an embedding with ones sent by the caller. The app does not use it yet |
| POST | `/v1/forecast` | Weekly spending forecast |

**Classifier:** a fine-tuned ResNet18 (`budgey_classifier_v1.2.pt`). Classes: clothing, drinks, food, others, shoes. Below 0.85 confidence the answer is `others`.

**Forecast:** takes `weekly_totals`, `horizon` (default 4) and `target_weekly`. It uses the last 26 weeks and ARIMA(0,1,1), or a moving average with fewer than 10 weeks. The verdict is `warn` or `keep_it_up`.

## Settings

`BUDGEY_MAX_UPLOAD_BYTES`, `BUDGEY_MATCH_THRESHOLD` (for `/v1/match` only) and `BUDGEY_ALLOWED_ORIGINS`. See `.env.example`.

## Layout

```
app/
  main.py      app, CORS, routers
  config.py    settings from environment variables
  schemas.py   request and response shapes
  routers/     health, embed (classify), match, forecast
  ml/          embedder.py (classifier), similarity.py
tests/         test_api.py, backtest_forecast.py
```
