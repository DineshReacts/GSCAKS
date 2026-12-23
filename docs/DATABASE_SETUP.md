# MySQL Database Setup & Migrations

## 1. Create the Database

```sql
CREATE DATABASE gs_cakes_sweets CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`:

```env
DATABASE_URL="mysql+pymysql://USER:PASSWORD@HOST:3306/gs_cakes_sweets"
```

## 3. Run Migrations & Seed Data

```bash
cd backend
alembic revision --autogenerate -m "initial schema"
alembic upgrade head
python -m app.database.seed
```

The seed script populates all cake and sweet categories, sample products with INR (`₹`) pricing and weight variants, a sample `WELCOME10` coupon, and default business settings.
