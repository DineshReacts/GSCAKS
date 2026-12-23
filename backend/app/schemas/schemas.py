from datetime import datetime
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.catalog import ProductType
from app.models.commerce import OrderStatus, PaymentMethod
from app.models.user import UserRole


class ORMBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# --- User / Auth ---
class UserSyncRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=30)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    phone: Optional[str] = Field(default=None, max_length=30)


class UserResponse(ORMBase):
    id: int
    firebase_uid: str
    email: str
    full_name: str
    phone: Optional[str] = None
    role: UserRole
    is_active: bool
    created_at: datetime


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- Categories ---
class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    slug: str = Field(..., min_length=2, max_length=140)
    product_type: ProductType
    description: Optional[str] = None
    image_url: Optional[str] = None
    display_order: int = 0
    is_active: bool = True


class CategoryResponse(ORMBase):
    id: int
    name: str
    slug: str
    product_type: ProductType
    description: Optional[str] = None
    image_url: Optional[str] = None
    display_order: int
    is_active: bool


# --- Products ---
class ProductImageIn(BaseModel):
    image_url: str
    storage_path: Optional[str] = None
    alt_text: Optional[str] = None
    is_primary: bool = False
    sort_order: int = 0


class ProductImageOut(ORMBase):
    id: int
    image_url: str
    storage_path: Optional[str] = None
    alt_text: Optional[str] = None
    is_primary: bool
    sort_order: int


class ProductVariantIn(BaseModel):
    weight_label: str
    price: Decimal = Field(..., ge=0)
    sku: Optional[str] = None
    is_default: bool = False
    in_stock: bool = True


class ProductVariantOut(ORMBase):
    id: int
    weight_label: str
    price: Decimal
    sku: Optional[str] = None
    is_default: bool
    in_stock: bool


class InventoryOut(ORMBase):
    stock_quantity: int
    low_stock_threshold: int
    track_inventory: bool


class ProductCreate(BaseModel):
    category_id: int
    name: str = Field(..., min_length=2, max_length=180)
    slug: str = Field(..., min_length=2, max_length=200)
    product_type: ProductType
    short_description: Optional[str] = None
    description: str
    base_price: Decimal = Field(..., ge=0)
    is_featured: bool = False
    is_bestseller: bool = False
    is_available: bool = True
    is_eggless_option: bool = True
    stock_quantity: int = 20
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    images: List[ProductImageIn] = []
    variants: List[ProductVariantIn] = []


class ProductUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    slug: Optional[str] = None
    product_type: Optional[ProductType] = None
    short_description: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[Decimal] = None
    is_featured: Optional[bool] = None
    is_bestseller: Optional[bool] = None
    is_available: Optional[bool] = None
    is_eggless_option: Optional[bool] = None
    stock_quantity: Optional[int] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    images: Optional[List[ProductImageIn]] = None
    variants: Optional[List[ProductVariantIn]] = None


class ProductResponse(ORMBase):
    id: int
    category_id: int
    category: Optional[CategoryResponse] = None
    name: str
    slug: str
    product_type: ProductType
    short_description: Optional[str] = None
    description: str
    base_price: Decimal
    currency: str
    rating: float
    review_count: int
    is_featured: bool
    is_bestseller: bool
    is_available: bool
    is_eggless_option: bool
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    images: List[ProductImageOut] = []
    variants: List[ProductVariantOut] = []
    inventory: Optional[InventoryOut] = None
    created_at: datetime


# --- Orders ---
class OrderItemIn(BaseModel):
    product_id: int
    variant_id: Optional[int] = None
    weight_label: str
    quantity: int = Field(..., ge=1, le=100)
    custom_message: Optional[str] = None


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=150)
    customer_email: EmailStr
    customer_phone: str = Field(..., min_length=7, max_length=30)
    delivery_address: str = Field(..., min_length=5)
    city: str = "Vellore"
    state: str = "Tamil Nadu"
    pincode: str = Field(..., min_length=4, max_length=20)
    delivery_date: Optional[str] = None
    delivery_slot: Optional[str] = None
    notes: Optional[str] = None
    payment_method: PaymentMethod = PaymentMethod.CASH_ON_DELIVERY
    coupon_code: Optional[str] = None
    items: List[OrderItemIn] = Field(..., min_length=1)


class OrderItemOut(ORMBase):
    id: int
    product_id: Optional[int] = None
    product_name: str
    weight_label: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal
    custom_message: Optional[str] = None


class OrderResponse(ORMBase):
    id: int
    order_number: str
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address: str
    city: str
    state: str
    pincode: str
    delivery_date: Optional[str] = None
    delivery_slot: Optional[str] = None
    notes: Optional[str] = None
    payment_method: PaymentMethod
    status: OrderStatus
    subtotal: Decimal
    discount_amount: Decimal
    delivery_fee: Decimal
    total_amount: Decimal
    coupon_code: Optional[str] = None
    items: List[OrderItemOut] = []
    created_at: datetime
    updated_at: datetime


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# --- Contact & Settings ---
class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    phone: Optional[str] = None
    subject: Optional[str] = None
    message: str = Field(..., min_length=5, max_length=2000)


class ContactResponse(ORMBase):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    subject: Optional[str] = None
    message: str
    is_resolved: bool
    created_at: datetime


class BusinessSettingsUpdate(BaseModel):
    business_name: Optional[str] = None
    location: Optional[str] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    opening_hours: Optional[str] = None


class BusinessSettingsResponse(ORMBase):
    business_name: str
    location: str
    phone: str
    whatsapp: str
    email: str
    opening_hours: str
