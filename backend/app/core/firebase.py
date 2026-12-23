import os
import logging
from typing import Optional

import firebase_admin
from firebase_admin import auth as firebase_auth, credentials, storage

from app.core.config import settings

logger = logging.getLogger(__name__)

_firebase_initialized = False


def init_firebase() -> None:
    """Initialize Firebase Admin SDK if credentials are provided."""
    global _firebase_initialized
    if _firebase_initialized or firebase_admin._apps:
        _firebase_initialized = True
        return

    cred_path = settings.FIREBASE_CREDENTIALS_PATH
    if cred_path and os.path.isfile(cred_path):
        cred = credentials.Certificate(cred_path)
        options = {}
        if settings.FIREBASE_STORAGE_BUCKET:
            options["storageBucket"] = settings.FIREBASE_STORAGE_BUCKET
        firebase_admin.initialize_app(cred, options or None)
        _firebase_initialized = True
        logger.info("Firebase Admin SDK initialized from certificate file.")
    elif settings.FIREBASE_PROJECT_ID:
        # Allows Application Default Credentials on hosted platforms (Render/GCP)
        options = {"projectId": settings.FIREBASE_PROJECT_ID}
        if settings.FIREBASE_STORAGE_BUCKET:
            options["storageBucket"] = settings.FIREBASE_STORAGE_BUCKET
        firebase_admin.initialize_app(options=options)
        _firebase_initialized = True
        logger.info("Firebase Admin SDK initialized with default credentials.")
    else:
        logger.warning(
            "Firebase Admin SDK not configured. Set FIREBASE_CREDENTIALS_PATH or FIREBASE_PROJECT_ID."
        )


def verify_firebase_token(id_token: str) -> dict:
    """Verify a Firebase ID token and return decoded claims."""
    init_firebase()
    if not firebase_admin._apps:
        raise RuntimeError("Firebase Admin SDK is not configured on the server.")
    return firebase_auth.verify_id_token(id_token)


def get_storage_bucket() -> Optional[object]:
    init_firebase()
    if not firebase_admin._apps or not settings.FIREBASE_STORAGE_BUCKET:
        return None
    return storage.bucket(settings.FIREBASE_STORAGE_BUCKET)
