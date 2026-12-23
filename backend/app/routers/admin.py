from decimal import Decimal
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.security import get_current_user, require_admin
from app.database.session import get_db
from app.models.catalog import Product
from app.models.commerce import BusinessSettings, ContactMessage, Order, OrderStatus
from app.models.user import User, UserRole
from app.schemas.schemas import (
    BusinessSettingsResponse,
    BusinessSettingsUpdate,
    ContactCreate,
    ContactResponse,
    OrderResponse,
    ProductResponse,
    UserResponse,
)

router = APIRouter(tags=["Admin & Contact"])


@router.get("/customers/me", response_model=UserResponse)
def get_customer_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/customers", response_model=List[UserResponse])
def list_customers(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(User).filter(User.role == UserRole.CUSTOMER).order_by(User.created_at.desc()).all()


@router.get("/admin/dashboard")
def admin_dashboard(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total_amount), Decimal("0.00")))
        .filter(Order.status != OrderStatus.CANCELLED)
        .scalar()
        or Decimal("0.00")
    )
    total_customers = db.query(func.count(User.id)).filter(User.role == UserRole.CUSTOMER).scalar() or 0
    total_products = db.query(func.count(Product.id)).scalar() or 0
    pending_orders = db.query(func.count(Order.id)).filter(Order.status == OrderStatus.PENDING).scalar() or 0
    return {
        "total_orders": total_orders,
        "total_revenue": float(total_revenue),
        "total_customers": total_customers,
        "total_products": total_products,
        "pending_orders": pending_orders,
    }


@router.get("/admin/orders", response_model=List[OrderResponse])
def admin_orders(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc()).all()


@router.get("/admin/products", response_model=List[ProductResponse])
def admin_products(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(Product)
        .options(
            joinedload(Product.category),
            joinedload(Product.images),
            joinedload(Product.variants),
            joinedload(Product.inventory),
        )
        .order_by(Product.created_at.desc())
        .all()
    )


@router.post("/contact", response_model=ContactResponse, status_code=201)
def submit_contact_message(payload: ContactCreate, db: Session = Depends(get_db)):
    msg = ContactMessage(**payload.model_dump())
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.get("/settings", response_model=BusinessSettingsResponse)
def get_business_settings(db: Session = Depends(get_db)):
    settings_row = db.query(BusinessSettings).first()
    if not settings_row:
        return BusinessSettingsResponse(
            business_name="GS CAKES AND SWEETS",
            location="Vellore, Tamil Nadu, India",
            phone="",
            whatsapp="",
            email="",
            opening_hours="",
        )
    return settings_row


@router.put("/admin/settings", response_model=BusinessSettingsResponse)
def update_business_settings(
    payload: BusinessSettingsUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    settings_row = db.query(BusinessSettings).first()
    if not settings_row:
        settings_row = BusinessSettings()
        db.add(settings_row)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(settings_row, k, v)
    db.commit()
    db.refresh(settings_row)
    return settings_row
