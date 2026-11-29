# Raitha Mitra AI
**Your Smart Farming Companion**

## 1. Project Introduction

Raitha Mitra AI is a full-stack Smart Crop Recommendation System that helps farmers identify suitable crops based on their field conditions: **soil type**, **current farming season**, **expected rainfall (mm)**, and **water availability** (Low, Medium, High).

All crop profiles, soil compatibility mappings, and rotation relationships are stored in **PostgreSQL** and evaluated by a configurable rule-based scoring engine in **FastAPI**, served to a responsive **React + TypeScript** frontend.

---

## 2. Project Objectives

1. Help farmers choose suitable crops for their local field conditions.
2. Recommend crops based on soil type, cropping season, expected rainfall, and water availability.
3. Reduce the risk of unsuitable crop selection by enforcing soil and season eligibility before scoring.
4. Provide next-season crop suggestions using database-backed crop rotation relationships.
5. Present a clear, accessible interface that farmers can use across desktop and mobile devices.
6. Store crop information and rotation relationships in PostgreSQL with Alembic migrations.
7. Maintain clean separation of frontend, backend, database, and business logic.

---

## 3. Main Features

- **Smart Crop Recommendation**: Evaluates eligible crops and ranks them by suitability score (`85–100: Highly Suitable`, `70–84: Suitable`, `50–69: Moderate`, `< 50: Not Recommended` and excluded from positive recommendations).
- **Soil-Based Crop Selection**: Matches farmer soil types against the `crop_soils` many-to-many table.
- **Rainfall Analysis**: Evaluates expected rainfall (mm) against each crop's `[min_rainfall, max_rainfall]` window.
- **Water Availability Analysis**: Compares farm water availability (`Low`, `Medium`, `High`) with crop water requirements.
- **Smart Crop Rotation Pairing (+1 Suggestion)**: Suggests an ideal follow-up crop for the next season.
- **Crop Details View**: Full agronomic profile including soil suitability, season, rainfall range, water requirement, duration, and next-season rotation link.

---

## 4. Unique Feature: Smart Crop Rotation Pairing (+1 Suggestion)

In addition to recommending a crop for the current season, Raitha Mitra AI retrieves an optional `ideal_next_crop_id` self-referencing relationship from PostgreSQL:

- Example: **Cotton (Kharif)** → **Gram (Rabi)**
- Validates next-season soil compatibility against the farmer's selected soil type.
- Validates next-season season, rainfall, and water compatibility when next-season inputs are provided (`Confirmed` status).
- Clearly labels the suggestion as **Provisional** when next-season weather and water conditions have not been provided.
- Excludes incompatible next-season crops from confirmed recommendations and displays `"No rotation suggestion available."` when no rotation link exists.
- Provides verified agronomic context (for example, legumes such as Gram can contribute nitrogen through biological nitrogen fixation) without claiming guaranteed yields or soil restoration.

---

## 5. Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide React Icons, React Router
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy 2, Pydantic v2
- **Database**: PostgreSQL, Alembic migrations
- **Testing**: Pytest (backend), Vitest + React Testing Library (frontend)

---

## 6. Folder Structure

```text
CRP/
├── backend/
│   ├── alembic/
│   │   ├── versions/
│   │   │   └── 0001_initial_schema.py
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── database/
│   │   │   ├── seed.py
│   │   │   └── session.py
│   │   ├── models/
│   │   │   └── crop.py
│   │   ├── schemas/
│   │   │   └── crop.py
│   │   ├── services/
│   │   │   └── recommendation.py
│   │   └── main.py
│   ├── tests/
│   │   ├── conftest.py
│   │   └── test_api.py
│   ├── alembic.ini
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── robots.txt
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── test/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

---

## 7. Prerequisites

- **Python** 3.11+
- **Node.js** 20+ and **npm**
- **PostgreSQL** 14+

---

## 8. Database Setup (SQLite Default / Optional PostgreSQL)

By default, **Raitha Mitra AI** uses **SQLite** (`sqlite:///./raitha_mitra_ai.db`) so it runs immediately with zero external database installation. Tables and sample seed data are also initialized automatically when the backend starts.

If you want to use **PostgreSQL** instead, create the database and set `DATABASE_URL` in `.env`:

```sql
CREATE DATABASE raitha_mitra_ai;
```

---

## 9. Environment Variable Configuration

Copy `.env.example` to `.env` at the project root (and/or inside `backend/.env`):

```bash
cp .env.example .env
```

Key variables:
- `DATABASE_URL`: Defaults to `sqlite:///./raitha_mitra_ai.db` (or set `postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/raitha_mitra_ai`)
- `CORS_ORIGINS`: `http://localhost:5173,http://127.0.0.1:5173`
- `WEIGHT_SOIL`, `WEIGHT_SEASON`, `WEIGHT_RAINFALL`, `WEIGHT_WATER`: Configurable scoring weights (must sum to `100`).
- `VITE_API_BASE_URL`: `http://localhost:8000/api`

---

## 10. Backend Installation & Startup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

python -m pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

Swagger UI is available at `http://localhost:8000/docs`.

---

## 11. Frontend Installation & Startup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## 12. Database Migration Commands

From the `backend/` directory with your virtual environment active:

```bash
alembic upgrade head
```

---

## 13. Seed Data Instructions

Populate illustrative sample seasons, soil types, crops, and rotation relationships:

```bash
cd backend
python -m app.database.seed
```

> **Note on Seed Data**: The seeded crop suitability ranges, water requirements, and rotation pairings are illustrative sample records for development and testing. Validate all agronomic data with local agricultural experts before production deployment in a target region.

---

## 14. API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/soil-types` | List all available soil types |
| `GET` | `/api/seasons` | List all available cropping seasons |
| `GET` | `/api/crops` | List all crops with soil compatibility |
| `GET` | `/api/crops/{id}` | Get detailed crop profile and rotation relationship |
| `GET` | `/api/crops/{id}/rotation` | Validate/retrieve next-season crop rotation suggestion |
| `POST` | `/api/recommend` | Compute ranked crop recommendations and +1 rotation pairing |

---

## 15. Testing Commands

### Backend (Pytest)

```bash
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend (Vitest)

```bash
cd frontend
npm test
```

---

## 16. Team & Contributions

| Member | GitHub | Track | Key Contributions |
| :--- | :--- | :--- | :--- |
| **Sanjana M K** | [@MKSanjana14](https://github.com/MKSanjana14) | Database, Data Ingestion & Regional Analytics | SQLAlchemy models (`crop.py`), Alembic migrations, seed data for 31 Karnataka districts, DES/APY CSV importer (`csv_importer.py`), and district analytics service (`district_service.py`). |
| **Bhavana** | [@Bhavana2324](https://github.com/Bhavana2324) | Recommendation Engine, REST API & Backend Tests | Configurable suitability scoring engine & +1 smart crop rotation validation (`recommendation.py`), Pydantic v2 schemas, FastAPI `/api/*` routes (`routes.py`), and Pytest suite. |
| **Bhagyalaxmi** | [@Bhagyalaxmi47](https://github.com/Bhagyalaxmi47) | Frontend Core UI, Pages & API Integration | App routing (`App.tsx`), REST API client (`api.ts`), TypeScript types, reusable UI components, and `HomePage`, `RecommendationPage`, `ResultsPage`, `CropDetailsPage`, `AboutPage`. |
| **Lahari** | [@lahari27-22](https://github.com/lahari27-22) | Regional Explorer, Localization (i18n) & Frontend QA | Karnataka 31-district `RegionalExplorerPage`, English & Kannada i18n (`en.json`, `kn.json`, `LanguageSwitcher`), Vitest + RTL test suite, and project documentation. |

For branch workflow and file-level ownership, see [CONTRIBUTING.md](CONTRIBUTING.md).
