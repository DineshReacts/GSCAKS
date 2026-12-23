from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.security import require_admin
from app.database.session import get_db
from app.models.catalog import Category, Inventory, Product, ProductImage, ProductType, ProductVariant
from app.models.user import User
from app.schemas.schemas import (
    CategoryCreate,
    CategoryResponse,
    ProductCreate,
    ProductResponse,
    ProductUpdate,
)

router = APIRouter(tags=["Catalog"])


@router.get("/categories", response_model=List[CategoryResponse])
def list_categories(
    product_type: Optional[ProductType] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Category).filter(Category.is_active.is_(True))
    if product_type:
        q = q.filter(Category.product_type == product_type)
    return q.order_by(Category.display_order.asc(), Category.name.asc()).all()


@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(Category).filter(
        or_(Category.slug == payload.slug, Category.name == payload.name)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name or slug already exists.")
    cat = Category(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.get("/products", response_model=List[ProductResponse])
def list_products(
    product_type: Optional[ProductType] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    bestseller: Optional[bool] = None,
    available_only: bool = True,
    limit: int = Query(default=60, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    q = db.query(Product).options(
        joinedload(Product.category),
        joinedload(Product.images),
        joinedload(Product.variants),
        joinedload(Product.inventory),
    )
    if available_only:
        q = q.filter(Product.is_available.is_(True))
    if product_type:
        q = q.filter(Product.product_type == product_type)
    if category:
        q = q.join(Category).filter(Category.slug == category)
    if featured is not None:
        q = q.filter(Product.is_featured.is_(featured))
    if bestseller is not None:
        q = q.filter(Product.is_bestseller.is_(bestseller))
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(
            or_(
                Product.name.ilike(term),
                Product.short_description.ilike(term),
                Product.description.ilike(term),
            )
        )
    return q.order_by(Product.is_bestseller.desc(), Product.created_at.desc()).offset(offset).limit(limit).all()


@router.get("/products/{id_or_slug}", response_model=ProductResponse)
def get_product(id_or_slug: str, db: Session = Depends(get_db)):
    q = db.query(Product).options(
        joinedload(Product.category),
        joinedload(Product.images),
        joinedload(Product.variants),
        joinedload(Product.inventory),
    )
    product = (
        q.filter(Product.id == int(id_or_slug)).first()
        if id_or_slug.isdigit()
        else q.filter(Product.slug == id_or_slug).first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product


@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.query(Product).filter(Product.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Product slug already exists.")

    product_data = payload.model_dump(exclude={"images", "variants", "stock_quantity"})
    product = Product(**product_data)
    db.add(product)
    db.flush()

    for img in payload.images:
        db.add(ProductImage(product_id=product.id, **img.model_dump()))
    for var in payload.variants:
        db.add(ProductVariant(product_id=product.id, **var.model_dump()))
    db.add(Inventory(product_id=product.id, stock_quantity=payload.stock_quantity))

    db.commit()
    db.refresh(product)
    return product


@router.put("/products/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    update_data = payload.model_dump(exclude_unset=True, exclude={"images", "variants", "stock_quantity"})
    for key, value in update_data.items():
        setattr(product, key, value)

    if payload.stock_quantity is not None:
        if product.inventory:
            product.inventory.stock_quantity = payload.stock_quantity
        else:
            db.add(Inventory(product_id=product.id, stock_quantity=payload.stock_quantity))

    if payload.images is not None:
        db.query(ProductImage).filter(ProductImage.product_id == product.id).delete()
        for img in payload.images:
            db.add(ProductImage(product_id=product.id, **img.model_dump()))

    if payload.variants is not None:
        db.query(ProductVariant).filter(ProductVariant.product_id == product.id).delete()
        for var in payload.variants:
            db.add(ProductVariant(product_id=product.id, **var.model_dump()))

    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(product)
    db.commit()
    return None
