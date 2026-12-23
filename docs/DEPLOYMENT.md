# Deployment Guide

## Frontend — Vercel
1. Push the repository to GitHub.
2. Import the project in Vercel and set **Root Directory** to `frontend`.
3. Add environment variables from `frontend/.env.example` (including `VITE_API_BASE_URL` pointing to your deployed FastAPI backend).
4. Build command: `npm run build` | Output directory: `dist`.

## Backend — Render (or equivalent)
1. Create a Web Service pointing to `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables from `backend/.env.example`, including `DATABASE_URL`, `ALLOWED_ORIGINS`, `ADMIN_EMAILS`, and Firebase Admin credentials.

## Database — MySQL
Provision a managed MySQL 8+ instance (e.g., Railway, Aiven, AWS RDS, or PlanetScale-compatible MySQL) and run `alembic upgrade head` followed by `python -m app.database.seed`.

## Images — Firebase Storage
Enable Firebase Storage in your Firebase project, configure the bucket name in both `frontend/.env` and `backend/.env`, and restrict write access to authenticated admin users.
