"""Core: DB connection, shared helpers, ID sequence generators, audit + notifications."""
import os
import random
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Optional
import certifi
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ReturnDocument

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

DEFAULT_MONGO_URI = "mongodb+srv://hk2493200_db_user:Nkd4Yk9RJ5XFmZjh@cluster0.asxnmmo.mongodb.net/?appName=Cluster0"
mongo_url = os.environ.get('MONGODB_URI') or os.environ.get('MONGO_URL') or DEFAULT_MONGO_URI
try:
    client = AsyncIOMotorClient(mongo_url, tlsCAFile=certifi.where())
except Exception:
    client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


def quarter_for(dt: datetime) -> str:
    return {1: "A", 2: "A", 3: "A", 4: "B", 5: "B", 6: "B",
            7: "C", 8: "C", 9: "C", 10: "D", 11: "D", 12: "D"}[dt.month]


async def _next_counter(key: str, start: int = 105225, min_step: int = 501, max_step: int = 999) -> int:
    """Atomically allocate the next number for `key`.
    - First allocation == `start` (e.g. 105225, always >= 500).
    - Subsequent allocations atomically increment by a random step >= 500 (e.g. 501..999).
    - Monotonically increasing guarantees ZERO duplicate IDs across all sections.
    """
    step = random.randint(min_step, max_step)
    doc = await db.sequence_counters.find_one_and_update(
        {"_id": key, "currentVal": {"$gte": start}},
        {"$inc": {"currentVal": step}},
        return_document=ReturnDocument.AFTER,
    )
    if doc is not None and "currentVal" in doc:
        return doc["currentVal"]

    try:
        await db.sequence_counters.update_one(
            {"_id": key},
            {"$set": {"currentVal": start}},
            upsert=True,
        )
        return start
    except Exception:
        doc = await db.sequence_counters.find_one_and_update(
            {"_id": key},
            {"$inc": {"currentVal": step}},
            upsert=True,
            return_document=ReturnDocument.AFTER,
        )
        return doc.get("currentVal", start)


async def gen_simpldsc_id() -> dict:
    """SPLDSC-[YEAR]-[QUARTER]-[6DIGIT] starting at 105225 with random step >= 500."""
    dt = datetime.now(timezone.utc)
    year, q = dt.year, quarter_for(dt)
    key = f"SPLDSC-{year}-{q}"
    num = await _next_counter(key, 105225)
    return {
        "simplDscId": f"SPLDSC-{year}-{q}-{num}",
        "year": year, "quarter": q, "sequenceNumber": num,
    }


async def gen_order_id() -> str:
    """Generate permanent unique 7-digit random order ID (e.g. SD-2026-1234567) between 1000000 and 9999999."""
    year = datetime.now(timezone.utc).year
    for _ in range(50):
        rand_num = random.randint(1000000, 9999999)
        order_id = f"SD-{year}-{rand_num}"
        existing = await db.orders.find_one({"orderId": order_id}, {"_id": 1})
        if not existing:
            return order_id
    raise RuntimeError("Failed to generate unique Order ID after 50 attempts")


async def gen_invoice_no() -> str:
    """Generate permanent unique 7-digit random invoice number (e.g. INV-2026-1234568) between 1000000 and 9999999."""
    year = datetime.now(timezone.utc).year
    for _ in range(50):
        rand_num = random.randint(1000000, 9999999)
        inv_no = f"INV-{year}-{rand_num}"
        # Check uniqueness across both orders and invoices collections
        existing_order = await db.orders.find_one({"invoiceNo": inv_no}, {"_id": 1})
        if existing_order:
            continue
        existing_invoice = await db.invoices.find_one({"invoiceNo": inv_no}, {"_id": 1})
        if existing_invoice:
            continue
        return inv_no
    raise RuntimeError("Failed to generate unique Invoice ID after 50 attempts")


async def gen_ticket_id() -> str:
    """Generate unpredictable 7-digit random support ticket ID (e.g. TKT-2026-1234568) instead of sequential counter."""
    year = datetime.now(timezone.utc).year
    for _ in range(20):
        rand_num = random.randint(1000000, 9999999)
        tkt_id = f"TKT-{year}-{rand_num}"
        existing = await db.support_tickets.find_one({"ticketId": tkt_id}, {"_id": 1})
        if not existing:
            return tkt_id
    return f"TKT-{year}-{random.randint(10000000, 99999999)}"


async def gen_agent_code() -> str:
    num = await _next_counter("AGENT-CODE", 105225)
    return f"AGT-{num}"


def clean(doc: dict) -> dict:
    """Strip Mongo _id for JSON responses."""
    if doc and "_id" in doc:
        doc = {k: v for k, v in doc.items() if k != "_id"}
    return doc


async def audit(actor: dict, action: str, entity: str, entity_id: str,
                old_value=None, new_value=None, ip: str = None):
    await db.audit_logs.insert_one({
        "id": new_id(),
        "actorId": actor.get("id") if actor else None,
        "actorEmail": actor.get("email") if actor else None,
        "role": actor.get("role") if actor else None,
        "action": action,
        "entity": entity,
        "entityId": entity_id,
        "oldValue": old_value,
        "newValue": new_value,
        "ip": ip,
        "timestamp": now_iso(),
    })


async def notify(recipient_type: str, recipient_id: str, ntype: str, title: str,
                 message: str, related_entity: str = None, related_id: str = None):
    await db.notifications.insert_one({
        "id": new_id(),
        "recipientType": recipient_type,  # 'customer' | 'staff'
        "recipientId": recipient_id,
        "type": ntype,
        "title": title,
        "message": message,
        "relatedEntity": related_entity,
        "relatedEntityId": related_id,
        "read": False,
        "createdAt": now_iso(),
    })


DOCUMENT_RETENTION_DAYS = 180


def document_expiry_dt(base_dt: Optional[datetime] = None) -> datetime:
    """Return UTC datetime 180 days from base_dt for MongoDB TTL auto-deletion."""
    ref = base_dt or datetime.now(timezone.utc)
    return ref + timedelta(days=DOCUMENT_RETENTION_DAYS)


def _parse_iso_utc(val) -> Optional[datetime]:
    if isinstance(val, datetime):
        return val if val.tzinfo else val.replace(tzinfo=timezone.utc)
    if not val:
        return None
    try:
        dt = datetime.fromisoformat(str(val).replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except Exception:
        return None


def is_document_expired(doc: dict, now: Optional[datetime] = None) -> bool:
    """Return True once a document has passed its 180-day retention window."""
    if not doc:
        return False
    ref = now or datetime.now(timezone.utc)
    exp = _parse_iso_utc(doc.get("expiresAt"))
    if exp is not None:
        return exp <= ref
    uploaded = _parse_iso_utc(doc.get("uploadedAt"))
    if uploaded is not None:
        return uploaded + timedelta(days=DOCUMENT_RETENTION_DAYS) <= ref
    return False


async def cleanup_expired_documents() -> int:
    """Delete DSC documents older than 180 days (TTL-marked and legacy records)."""
    now = datetime.now(timezone.utc)
    cutoff_iso = (now - timedelta(days=DOCUMENT_RETENTION_DAYS)).isoformat()
    res = await db.documents.delete_many({
        "$or": [
            {"expiresAt": {"$lte": now}},
            {"expiresAt": {"$exists": False}, "uploadedAt": {"$lt": cutoff_iso}},
            {"expiresAt": None, "uploadedAt": {"$lt": cutoff_iso}},
        ]
    })
    return int(res.deleted_count or 0)


async def backfill_document_expiry() -> int:
    """Ensure legacy documents without expiresAt carry a UTC Date for MongoDB TTL."""
    updated = 0
    cursor = db.documents.find(
        {"$or": [{"expiresAt": {"$exists": False}}, {"expiresAt": None}]},
        {"_id": 1, "uploadedAt": 1},
    )
    async for doc in cursor:
        uploaded_dt = _parse_iso_utc(doc.get("uploadedAt")) or datetime.now(timezone.utc)
        await db.documents.update_one(
            {"_id": doc["_id"]},
            {"$set": {"expiresAt": document_expiry_dt(uploaded_dt)}},
        )
        updated += 1
    return updated


async def fetch_active_documents(
    query: dict,
    projection: Optional[dict] = None,
    sort_by: Optional[list] = None,
    limit: int = 100,
) -> list:
    """Fetch documents while immediately purging any that exceeded 180 days."""
    proj = dict(projection) if projection is not None else {"_id": 0}
    cursor = db.documents.find(query, proj)
    if sort_by:
        cursor = cursor.sort(sort_by)
    docs = await cursor.to_list(limit)
    now = datetime.now(timezone.utc)
    active = []
    expired_ids = []
    for d in docs:
        if is_document_expired(d, now):
            if d.get("id"):
                expired_ids.append(d["id"])
        else:
            active.append(d)
    if expired_ids:
        await db.documents.delete_many({"id": {"$in": expired_ids}})
    return active
