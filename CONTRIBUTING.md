# Contributing & Team Work Division

This repository uses a 4-member feature-branch workflow so each contributor's work is tracked cleanly on GitHub under their own account.

## Team & Assigned Tracks

| Member | GitHub | Branch | Track & Owned Files |
| :--- | :--- | :--- | :--- |
| **Member 1** | `MKSanjana14` | `feat/data-and-districts` | **Database, Data Ingestion & Regional Analytics** — `backend/app/models/crop.py`, `backend/app/database/`, `backend/alembic/`, `backend/app/services/csv_importer.py`, `backend/app/services/district_service.py` |
| **Member 2** | `Bhavana2324` | `feat/recommendation-api` | **Recommendation Engine, REST API & Backend Tests** — `backend/app/core/config.py`, `backend/app/main.py`, `backend/app/services/recommendation.py`, `backend/app/schemas/crop.py`, `backend/app/api/routes.py`, `backend/tests/` |
| **Member 3** | `Bhagyalaxmi47` | `feat/frontend-core` | **Frontend Core UI, Pages & API Client** — `frontend/src/App.tsx`, `frontend/src/services/api.ts`, `frontend/src/types/crop.ts`, core components, and `HomePage`, `RecommendationPage`, `ResultsPage`, `CropDetailsPage`, `AboutPage` |
| **Member 4** | `lahari27-22` | `feat/regional-i18n-tests` | **Regional Explorer, Localization (i18n) & Frontend QA/Docs** — `frontend/src/pages/RegionalExplorerPage.tsx`, `frontend/src/i18n/`, `frontend/src/components/LanguageSwitcher.tsx`, `frontend/src/test/`, `README.md` |

## Workflow for Each Member

1. Accept the GitHub repository collaborator invite.
2. Clone the repository and configure your Git identity:
   ```bash
   git clone https://github.com/MKSanjana14/raitha-mitra-ai.git
   cd raitha-mitra-ai
   git config user.name "YourGitHubUsername"
   git config user.email "your-github-email@gmail.com"
   ```
3. Check out your assigned branch:
   ```bash
   git checkout <your-branch>
   ```
4. Make your changes, commit, and push from your own GitHub account:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push origin <your-branch>
   ```
5. Open a Pull Request on GitHub from your branch into `main` for review and merge.
