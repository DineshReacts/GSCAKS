from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_firebase_claims, get_current_user
from app.core.config import settings
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.schemas import UserResponse, UserSyncRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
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
