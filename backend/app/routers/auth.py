import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    get_current_firebase_claims,
    get_current_user,
    hash_password,
    verify_password,
)
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.schemas import (
    AuthTokenResponse,
    ForgotPasswordRequest,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    UserResponse,
    UserSyncRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthTokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in instead.",
        )

    is_admin = email in settings.admin_email_set
    user = User(
        firebase_uid=f"local:{uuid.uuid4().hex}",
        email=email,
        full_name=payload.full_name.strip(),
        phone=(payload.phone or "").strip() or None,
        password_hash=hash_password(payload.password),
        role=UserRole.ADMIN if is_admin else UserRole.CUSTOMER,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return AuthTokenResponse(access_token=create_access_token(user), user=user)


@router.post("/login", response_model=AuthTokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled.",
        )

    return AuthTokenResponse(access_token=create_access_token(user), user=user)


@router.post("/forgot-password")
def forgot_password(_: ForgotPasswordRequest):
    return {
        "message": "If an account exists for that email, please contact GS CAKES AND SWEETS support to reset your password (or enable Firebase Auth for automated email resets)."
    }


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_me(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.phone is not None:
        current_user.phone = payload.phone.strip() or None
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/sync-user", response_model=UserResponse)
def sync_user(
    payload: UserSyncRequest,
    claims: dict = Depends(get_current_firebase_claims),
    db: Session = Depends(get_db),
):
    firebase_uid = claims["uid"]
    email = (claims.get("email") or "").lower()
    display_name = payload.full_name or claims.get("name") or email.split("@")[0] or "Customer"

    user = db.query(User).filter(User.firebase_uid == firebase_uid).first()
    is_admin = email in settings.admin_email_set

    if user:
        if payload.full_name:
            user.full_name = payload.full_name
        if payload.phone is not None:
            user.phone = payload.phone
        if is_admin:
            user.role = UserRole.ADMIN
    else:
        user = User(
            firebase_uid=firebase_uid,
            email=email,
            full_name=display_name,
            phone=payload.phone,
            role=UserRole.ADMIN if is_admin else UserRole.CUSTOMER,
            is_active=True,
        )
        db.add(user)

    db.commit()
    db.refresh(user)
    return user
