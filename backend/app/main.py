from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from app.core.config import settings
from app.core.firebase import init_firebase
from app.database.session import Base, SessionLocal, engine
from app.models.catalog import Category
from app.routers import admin, auth, catalog, orders

# Ensure SQLAlchemy models are registered on Base.metadata
from app import models  # noqa: F401

logger = logging.getLogger(__name__)


def _ensure_schema_and_seed() -> None:
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if "users" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("users")}
        if "password_hash" not in columns:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)"))

    if settings.AUTO_SEED:
        db = SessionLocal()
        try:
            has_categories = db.query(Category.id).first() is not None
        finally:
            db.close()
        if not has_categories:
            from app.database.seed import seed

            seed()
            logger.info("Auto-seeded initial categories and products.")


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_firebase()
    try:
        _ensure_schema_and_seed()
    except Exception as exc:
        logger.warning("Startup schema initialization skipped: %s", exc)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="REST API for GS CAKES AND SWEETS — Vellore, Tamil Nadu, India",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.api_route("/", methods=["GET", "HEAD"], tags=["Health"])
def root():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "environment": settings.ENVIRONMENT,
        "database_dialect": engine.dialect.name,
    }


app.include_router(auth.router, prefix="/api")
app.include_router(catalog.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
