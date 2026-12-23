# GS Cakes and Sweets — Full-Stack E-Commerce Platform

A production-quality bakery and traditional Indian sweets e-commerce website for **GS CAKES AND SWEETS** (Vellore, Tamil Nadu, India).

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Lucide React
- **Backend:** Python FastAPI, SQLAlchemy ORM, Pydantic v2, Alembic migrations
- **Database:** MySQL 8+
- **Authentication:** Firebase Authentication (Email/Password & Google Sign-In) with server-side ID token verification
- **Image Storage:** Firebase Storage (product image upload, update, delete)

## Project Structure

```text
gs-cakes-and-sweets/
  frontend/
    public/              # robots.txt, sitemap.xml
    src/
      components/        # Navbar, Footer, ProductCard, SEO, ProtectedRoute, etc.
      context/           # AuthContext, CartContext
      layouts/           # MainLayout, AdminLayout
      pages/             # Storefront, Auth, Orders, Contact, Admin Dashboard
      services/          # api.js, firebase.js, storage.js
      styles/            # index.css (Tailwind + warm bakery design tokens)
  backend/
    app/
      core/              # config.py, firebase.py, security.py
      database/          # session.py, base.py, seed.py
      models/            # SQLAlchemy ORM models (MySQL)
      schemas/           # Pydantic request/response schemas
      routers/           # auth, products, categories, cart, orders, customers, reviews, contact, admin
      services/          # shared business logic
    migrations/          # Alembic migration config
    requirements.txt
  docs/
    DEPLOYMENT.md        # Vercel, Render, MySQL, Firebase Storage deployment guide
    DATABASE_SETUP.md    # MySQL initialization & migration guide
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
# source .venv/bin/activate # macOS/Linux
pip install -r requirements.txt
copy .env.example .env      # Configure MySQL & Firebase credentials
alembic upgrade head
python -m app.database.seed
uvicorn app.main:app --reload --port 8000
```

API docs will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env      # Configure API URL & Firebase Web SDK keys
npm run dev
```

Frontend will be available at `http://localhost:5173`.

## Documentation

- [Database Setup & Migrations](docs/DATABASE_SETUP.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
