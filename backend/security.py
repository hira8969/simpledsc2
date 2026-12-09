"""Auth: password hashing, JWT, dependencies, roles, OTP + rate limiting."""
import os
import jwt
import bcrypt
from datetime import datetime, timezone, timedelta
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from core import db, clean, new_id, now_iso, gen_simpldsc_id

JWT_SECRET = os.environ.get("JWT_SECRET", "simpldsc_super_secret_change_in_prod_2f9a7c1e8b4d6a3f")
JWT_ALGO = "HS256"

bearer = HTTPBearer(auto_error=False)

ROLES = ["super_admin", "staff", "doc_staff", "order_staff"]


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def make_token(subject: str, kind: str, extra: dict = None) -> str:
    payload = {
        "sub": subject,
        "kind": kind,  # 'customer' | 'admin'
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "iat": datetime.now(timezone.utc),
    }
    if extra:
        payload.update(extra)
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_token(token: str) -> dict:
    if not token or token in ("null", "undefined", "None", ""):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token_str = str(token).strip()
    try:
        return jwt.decode(token_str, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


async def get_current_customer(request: Request, creds: HTTPAuthorizationCredentials = Depends(bearer)):
    token = creds.credentials if creds else None
    if not token:
        auth_hdr = request.headers.get("authorization") or request.headers.get("x-customer-token") or request.headers.get("x-auth-token")
        if auth_hdr:
            token = auth_hdr.replace("Bearer ", "").replace("bearer ", "").strip()

    if not token or token in ("null", "undefined", "None", ""):
        raise HTTPException(status_code=401, detail="Not authenticated")

    payload = decode_token(token)
    if payload.get("kind") != "customer":
        raise HTTPException(status_code=401, detail="Customer auth required")

    user = await db.users.find_one({"id": payload["sub"]})
    if not user and payload.get("mobile"):
        clean_m = "".join(filter(str.isdigit, str(payload.get("mobile", ""))))[-10:]
        if len(clean_m) == 10:
            user = await db.users.find_one({
                "$or": [{"mobile": clean_m}, {"mobile": f"+91{clean_m}"}, {"mobile": f"91{clean_m}"}]
            })

    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return clean(user)


async def get_current_customer_optional(request: Request, creds: HTTPAuthorizationCredentials = Depends(bearer)):
    try:
        return await get_current_customer(request, creds)
    except HTTPException:
        return None


async def get_current_admin(request: Request, creds: HTTPAuthorizationCredentials = Depends(bearer)):
    token = creds.credentials if creds else request.query_params.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(token)
    if payload.get("kind") != "admin":
        raise HTTPException(status_code=401, detail="Admin auth required")
    admin = await db.admin_users.find_one({"id": payload["sub"]})
    if not admin or not admin.get("active", True):
        raise HTTPException(status_code=401, detail="Admin not found or disabled")
    return clean(admin)


async def get_current_agent(request: Request, creds: HTTPAuthorizationCredentials = Depends(bearer)):
    token = creds.credentials if creds else request.query_params.get("token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(token)
    if payload.get("kind") != "agent":
        raise HTTPException(status_code=401, detail="Agent auth required")
    agent = await db.agents.find_one({"id": payload["sub"]})
    if not agent or agent.get("status") == "Suspended":
        raise HTTPException(status_code=401, detail="Agent not found or suspended")
    return clean(agent)


def require_roles(*allowed):
    async def dep(admin: dict = Depends(get_current_admin)):
        if admin["role"] == "super_admin" or admin["role"] in allowed:
            return admin
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    return dep


def client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def validate_uploaded_file(content: bytes, content_type: str, filename: str, max_bytes: int = 5 * 1024 * 1024) -> str:
    """Validate uploaded file size, magic-byte signature, and sanitize filename."""
    import os as _os
    import re as _re

    allowed_types = {"application/pdf", "image/jpeg", "image/jpg", "image/png"}
    if content_type not in allowed_types:
        raise HTTPException(400, "Unsupported file type. Use PDF, JPG or PNG.")
    if not content or len(content) > max_bytes:
        raise HTTPException(400, f"File too large (max {max_bytes // (1024 * 1024)}MB)")

    # Verify actual file magic bytes to prevent MIME spoofing
    is_pdf = content.startswith(b"%PDF-")
    is_jpg = content.startswith(b"\xff\xd8\xff")
    is_png = content.startswith(b"\x89PNG\r\n\x1a\n")
    if content_type == "application/pdf" and not is_pdf:
        raise HTTPException(400, "Invalid PDF file signature.")
    if content_type in ("image/jpeg", "image/jpg") and not is_jpg:
        raise HTTPException(400, "Invalid JPEG file signature.")
    if content_type == "image/png" and not is_png:
        raise HTTPException(400, "Invalid PNG file signature.")

    base = _os.path.basename(str(filename or "document").replace("\\", "/"))
    safe_name = _re.sub(r"[^a-zA-Z0-9._-]", "_", base)[:120]
    return safe_name or "document"
