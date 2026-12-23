import random
import string
from datetime import datetime
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.security import get_current_user, get_optional_user, require_admin
from app.database.session import get_db
from app.models.catalog import Product, ProductVariant
from app.models.commerce import Coupon, Order, OrderItem, OrderStatus
from app.models.user import User, UserRole
from app.schemas.schemas import OrderCreate, OrderResponse, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["Orders"])


def _generate_order_number() -> str:
    stamp = datetime.utcnow().strftime("%y%m%d")
    rand = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"GS-{stamp}-{rand}"


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    subtotal = Decimal("0.00")
    order_items: List[OrderItem] = []

    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found.")
        if not product.is_available:
            raise HTTPException(status_code=400, detail=f"{product.name} is currently out of stock.")

        unit_price = Decimal(str(product.base_price))
        if item.variant_id:
            variant = db.query(ProductVariant).filter(
                ProductVariant.id == item.variant_id,
                ProductVariant.product_id == product.id,
            ).first()
            if not variant:
                raise HTTPException(status_code=400, detail=f"Selected weight option for {product.name} is invalid.")
            if not variant.in_stock:
                raise HTTPException(status_code=400, detail=f"{product.name} ({variant.weight_label}) is out of stock.")
            unit_price = Decimal(str(variant.price))

        if product.inventory and product.inventory.track_inventory:
            if product.inventory.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Only {product.inventory.stock_quantity} left in stock for {product.name}.",
                )
            product.inventory.stock_quantity -= item.quantity

        line_total = unit_price * item.quantity
        subtotal += line_total
        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                weight_label=item.weight_label,
                unit_price=unit_price,
                quantity=item.quantity,
                line_total=line_total,
                custom_message=item.custom_message,
            )
        )

    discount_amount = Decimal("0.00")
    applied_code: Optional[str] = None
    if payload.coupon_code:
        coupon = db.query(Coupon).filter(
            Coupon.code == payload.coupon_code.strip().upper(),
            Coupon.is_active.is_(True),
        ).first()
        if coupon and subtotal >= Decimal(str(coupon.min_order_amount)):
            pct_discount = (subtotal * Decimal(coupon.discount_percent)) / Decimal("100")
            if coupon.max_discount:
                pct_discount = min(pct_discount, Decimal(str(coupon.max_discount)))
            discount_amount = pct_discount.quantize(Decimal("0.01"))
            applied_code = coupon.code

    delivery_fee = Decimal("0.00") if subtotal >= Decimal("500.00") else Decimal("50.00")
    total_amount = max(Decimal("0.00"), subtotal - discount_amount + delivery_fee)

    order = Order(
        order_number=_generate_order_number(),
        user_id=current_user.id if current_user else None,
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        customer_phone=payload.customer_phone,
        delivery_address=payload.delivery_address,
        city=payload.city,
        state=payload.state,
        pincode=payload.pincode,
        delivery_date=payload.delivery_date,
        delivery_slot=payload.delivery_slot,
        notes=payload.notes,
        payment_method=payload.payment_method,
        status=OrderStatus.PENDING,
        subtotal=subtotal,
        discount_amount=discount_amount,
        delivery_fee=delivery_fee,
        total_amount=total_amount,
        coupon_code=applied_code,
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=List[OrderResponse])
def list_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    if current_user.role != UserRole.ADMIN and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to view this order.")
    return order


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
