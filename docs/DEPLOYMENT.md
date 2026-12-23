# Deployment Guide — Vercel (Frontend) + Render (Backend)

No local database file is committed to Git. When deployed on Render, the backend automatically initializes tables and seeds the initial 21 categories, 12 products, and `WELCOME10` coupon on startup (`AUTO_SEED=true`).

---

## 1. Deploy Backend on Render

1. Push the repository to GitHub.
2. In Render, click **New → Blueprint** and select your repo (it automatically detects [render.yaml](../render.yaml)), **or** create a **Web Service** manually:
   - **Root Directory:** `backend`
   - **Runtime:** Python (`3.12.8`, pinned via `backend/.python-version`)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
3. Set these **Environment Variables** on Render:
   | Variable | Value |
   | --- | --- |
   | `ENVIRONMENT` | `production` |
   | `DEBUG` | `false` |
   | `AUTO_SEED` | `true` |
   | `SECRET_KEY` | Generate a long random string (`render.yaml` auto-generates this) |
   | `DATABASE_URL` | `sqlite:////tmp/gs_cakes_sweets.db` *(quick start, ephemeral on Render free tier)* **OR** your hosted MySQL URL (`mysql+pymysql://USER:PASS@HOST:3306/DB`) for persistent production storage |
   | `ALLOWED_ORIGINS` | `https://YOUR-VERCEL-APP.vercel.app` (comma-separated, no trailing slash) |
   | `ADMIN_EMAILS` | Your admin email (e.g., `you@example.com`) |
4. Copy your live Render backend URL (e.g., `https://gs-cakes-and-sweets-api.onrender.com`). Verify `https://gs-cakes-and-sweets-api.onrender.com/api/health` returns `{"status":"ok",...}`.

---

## 2. Deploy Frontend on Vercel

1. In Vercel, click **Add New → Project** and import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Vercel automatically uses [frontend/vercel.json](../frontend/vercel.json) for SPA route rewrites (prevents 404s when refreshing `/cakes`, `/sweets`, `/admin`, etc.) and security headers.
4. Set these **Environment Variables** on Vercel:
   | Variable | Value |
   | --- | --- |
   | `VITE_API_BASE_URL` | `https://gs-cakes-and-sweets-api.onrender.com/api` |
   | `VITE_SITE_URL` | `https://YOUR-VERCEL-APP.vercel.app` |
   | `VITE_BUSINESS_PHONE` | *(optional — or update via Admin settings)* |
   | `VITE_BUSINESS_WHATSAPP` | *(optional)* |
   | `VITE_BUSINESS_EMAIL` | *(optional)* |
   | `VITE_BUSINESS_HOURS` | *(optional)* |
   *(Optional Firebase Web SDK keys if enabling Google Sign-In / Firebase Auth.)*
5. Click **Deploy**.
6. Go back to **Render → Environment** and update `ALLOWED_ORIGINS` to your exact Vercel domain (e.g., `https://your-app.vercel.app`), then redeploy Render.

---

## Important Note on Render Free Tier & Ephemeral SQLite
If you use `sqlite:////tmp/gs_cakes_sweets.db` on Render free tier, orders and user accounts reset whenever Render restarts or redeploys the service (the catalog automatically re-seeds). For **permanent** orders and user accounts, attach a hosted MySQL database (Aiven, Railway, AWS RDS, TiDB) and set `DATABASE_URL` in Render.
