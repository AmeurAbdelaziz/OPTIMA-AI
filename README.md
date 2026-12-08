# OPTIMA AI

OPTIMA AI is a local decision-support app for Tunisian public administrations. It helps users compare AI models for a selected administrative task, using available quality benchmarks, performance measurements, and environmental estimates.

The app runs locally. The primary recommendation flow is in English; some analytical screens may still contain French copy. It does not upload documents or call a paid AI API. Excel, PDF, Word, and “No file” are task categories only; the app does not accept document attachments.

## Quick start (Windows)

### 1. Install prerequisites

- Python 3.12 (recommended; the pinned scientific packages may not support newer Python releases yet)
- Node.js with npm

### 2. Install dependencies

Run these commands once from the project folder in PowerShell:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd frontend
npm.cmd ci
cd ..
```

If `py -3.12` is unavailable, install Python 3.12 first. The Python launcher may install it with `py install 3.12`; then open a new PowerShell window and retry.

### 3. Prepare local data and model artifacts

The raw challenge CSV is intentionally excluded from Git. Place the supplied CSV in the project root without editing it. The loader accepts either `master_environmental_dataset.csv` or the supplied filename `master_environmental_dataset (1).csv`. Then run the offline preparation pipeline once:

```powershell
.\.venv\Scripts\python.exe -m backend.data.inspect_dataset
.\.venv\Scripts\python.exe -m backend.data.clean_dataset
.\.venv\Scripts\python.exe -m backend.data.eda
.\.venv\Scripts\python.exe -m backend.ml.train
```

This generates local processed data, reports, charts, and model files required by the API. Keep these generated files in place when running the app. Training may take several minutes.

### 4. Run the app

```powershell
.\run.ps1
```

Open **http://127.0.0.1:5173/**. The launcher starts the frontend and backend together. Keep its PowerShell window open; press `Ctrl+C` to stop the app.

If PowerShell blocks the script, allow scripts for this terminal only, then start it again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\run.ps1
```

## Manual start

Use two PowerShell terminals from the project folder.

Backend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

Frontend:

```powershell
cd frontend
npm.cmd run dev
```

The API docs are at **http://127.0.0.1:8000/docs** and its health check is **http://127.0.0.1:8000/api/health**.

## Checks

From the project root:

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

From `frontend/`:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

## Data and interpretation

- The supplied challenge brief and raw dataset are source materials and should remain unchanged.
- The raw CSV and generated model/data artifacts are excluded from Git by design. A fresh checkout needs the supplied raw CSV and the preparation commands above before it can serve all screens.
- Recommendations use the locally prepared dataset and artifacts under `data/`, `reports/`, and `artifacts/`.
- Benchmark proxies, dataset estimates, and machine-learning predictions represent different evidence types; consult the Methodology and Data Lab screens for their definitions and limitations.
- Missing benchmark values are not treated as zero.
- Model availability and environmental estimates reflect the included dataset snapshots, not a live provider catalog or real-time measurements.
- Do not interpret a recommendation as procurement, privacy, security, or legal approval.

## Project structure

| Path | Purpose |
| --- | --- |
| `backend/` | FastAPI endpoints, recommendation logic, and offline ML |
| `frontend/` | React, TypeScript, and Vite interface |
| `data/` | Prepared datasets |
| `artifacts/models/` | Locally trained model artifacts |
| `reports/` | Evidence, evaluation outputs, and project report |
| `tests/` | Python project tests |
| `run.ps1` | Starts the backend and frontend on Windows |

## Troubleshooting

- **Dropdown choices are visible but recommendations fail:** make sure both servers are running. Check the backend health URL above.
- **Port 8000 or 5173 is already in use:** close the older server terminal before starting another copy.
- **NumPy tries to compile from source:** use Python 3.12 and recreate `.venv`; the pinned NumPy version may not have a wheel for the Python version currently selected.
- **The app shows a degraded health status:** the health endpoint lists missing local data or model artifacts. Restore or regenerate the required project artifacts before relying on affected screens.

