from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.firebase import init_firebase
from app.database.session import Base, engine
from app.routers import admin, auth, catalog, orders

# Ensure SQLAlchemy models are registered on Base.metadata
from app import models  # noqa: F401

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="REST API for GS CAKES AND SWEETS — Vellore, Tamil Nadu, India",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_firebase()
    # In production, prefer `alembic upgrade head`.
    if settings.ENVIRONMENT == "development":
        try:
            Base.metadata.create_all(bind=engine)
        except Exception:
            # Allow server to boot cleanly even before MySQL is started
            pass


@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": settings.APP_NAME}


app.include_router(auth.router, prefix="/api")
app.include_router(catalog.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
