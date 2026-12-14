"""Blog management routes (public + admin CRUD) and draft article seeding for SimplDSC."""
import html
import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from core import db, new_id, now_iso, clean, audit
from security import get_current_admin, require_roles, client_ip

blog_router = APIRouter()


def sanitize_blog_html(raw_html: str) -> str:
    """Strip dangerous tags/attributes from blog HTML content."""
    if not raw_html:
        return ""
    cleaned = re.sub(r"<\s*(script|iframe|object|embed|style|form)[^>]*>.*?<\s*/\s*\1\s*>", "", raw_html, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"<\s*(script|iframe|object|embed|style|form)[^>]*>", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+on[a-z]+\s*=\s*(['\"]).*?\1", "", cleaned, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"\s+on[a-z]+\s*=\s*[^\s>]+", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"(href|src)\s*=\s*(['\"])\s*javascript:.*?\2", r'\1="#"', cleaned, flags=re.IGNORECASE)
    return cleaned.strip()


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")
    return s[:120] or f"article-{new_id()[:6]}"


class BlogCreateReq(BaseModel):
    title: str
    slug: Optional[str] = None
    excerpt: str = ""
    content: str
    category: str = "DSC Guides"
    author: str = "SimplDSC Editorial Team"
    featuredImage: str = "/products/product-class-3-dsc-card.webp"
    seoTitle: Optional[str] = None
    metaDescription: Optional[str] = None
    status: str = "draft"  # draft | published
    relatedProductSlugs: list[str] = []


class BlogUpdateReq(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    author: Optional[str] = None
    featuredImage: Optional[str] = None
    seoTitle: Optional[str] = None
    metaDescription: Optional[str] = None
    status: Optional[str] = None
    relatedProductSlugs: Optional[list[str]] = None


# ---------- PUBLIC BLOG ENDPOINTS ----------
@blog_router.get("/blogs")
async def list_published_blogs(category: str = "", search: str = ""):
    q = {"status": "published"}
    if category and category != "All":
        q["category"] = category
    if search:
        rx = {"$regex": re.escape(search.strip()[:100]), "$options": "i"}
        q["$or"] = [{"title": rx}, {"excerpt": rx}, {"category": rx}]
    blogs = await db.blogs.find(q, {"_id": 0, "content": 0}).sort("publishedAt", -1).to_list(200)
    return blogs


@blog_router.get("/blogs/{slug}")
async def get_published_blog(slug: str):
    blog = await db.blogs.find_one({"slug": slug, "status": "published"}, {"_id": 0})
    if not blog:
        raise HTTPException(404, "Article not found")
    related = await db.blogs.find(
        {"status": "published", "slug": {"$ne": slug}},
        {"_id": 0, "content": 0},
    ).sort("publishedAt", -1).to_list(3)
    products = []
    if blog.get("relatedProductSlugs"):
        products = await db.products.find(
            {"slug": {"$in": blog["relatedProductSlugs"]}, "active": {"$ne": False}},
            {"_id": 0},
        ).to_list(6)
    return {"blog": blog, "relatedArticles": related, "relatedProducts": products}


# ---------- ADMIN BLOG ENDPOINTS ----------
@blog_router.get("/admin/blogs")
async def admin_list_blogs(admin: dict = Depends(get_current_admin)):
    return await db.blogs.find({}, {"_id": 0}).sort("updatedAt", -1).to_list(500)


@blog_router.post("/admin/blogs")
async def admin_create_blog(payload: BlogCreateReq, request: Request, admin: dict = Depends(require_roles("staff"))):
    slug = slugify(payload.slug or payload.title)
    if await db.blogs.find_one({"slug": slug}):
        slug = f"{slug}-{new_id()[:4]}"
    now = now_iso()
    status = "published" if payload.status == "published" else "draft"
    doc = {
        "id": new_id(),
        "title": payload.title.strip(),
        "slug": slug,
        "excerpt": payload.excerpt.strip(),
        "content": sanitize_blog_html(payload.content),
        "category": payload.category.strip() or "DSC Guides",
        "author": payload.author.strip() or "SimplDSC Editorial Team",
        "featuredImage": payload.featuredImage.strip() or "/products/product-class-3-dsc-card.webp",
        "seoTitle": (payload.seoTitle or payload.title).strip()[:120],
        "metaDescription": (payload.metaDescription or payload.excerpt).strip()[:200],
        "status": status,
        "relatedProductSlugs": payload.relatedProductSlugs or [],
        "publishedAt": now if status == "published" else None,
        "createdAt": now,
        "updatedAt": now,
    }
    await db.blogs.insert_one(doc)
    await audit(admin, "blog_created", "blog", doc["id"], None, doc["slug"], client_ip(request))
    return {"blog": clean(doc)}


@blog_router.put("/admin/blogs/{bid}")
async def admin_update_blog(bid: str, payload: BlogUpdateReq, request: Request, admin: dict = Depends(require_roles("staff"))):
    existing = await db.blogs.find_one({"id": bid})
    if not existing:
        raise HTTPException(404, "Blog post not found")
    updates = {"updatedAt": now_iso()}
    for field in ["title", "excerpt", "category", "author", "featuredImage", "seoTitle", "metaDescription"]:
        val = getattr(payload, field)
        if val is not None:
            updates[field] = val.strip()
    if payload.slug is not None:
        new_slug = slugify(payload.slug)
        conflict = await db.blogs.find_one({"slug": new_slug, "id": {"$ne": bid}})
        if conflict:
            raise HTTPException(400, "Slug already in use")
        updates["slug"] = new_slug
    if payload.content is not None:
        updates["content"] = sanitize_blog_html(payload.content)
    if payload.relatedProductSlugs is not None:
        updates["relatedProductSlugs"] = payload.relatedProductSlugs
    if payload.status is not None:
        st = "published" if payload.status == "published" else "draft"
        updates["status"] = st
        if st == "published" and not existing.get("publishedAt"):
            updates["publishedAt"] = now_iso()
    await db.blogs.update_one({"id": bid}, {"$set": updates})
    await audit(admin, "blog_updated", "blog", bid, existing.get("status"), updates.get("status"), client_ip(request))
    return {"blog": clean(await db.blogs.find_one({"id": bid}))}


@blog_router.delete("/admin/blogs/{bid}")
async def admin_delete_blog(bid: str, request: Request, admin: dict = Depends(require_roles("staff"))):
    existing = await db.blogs.find_one({"id": bid})
    if not existing:
        raise HTTPException(404, "Blog post not found")
    await db.blogs.delete_one({"id": bid})
    await audit(admin, "blog_deleted", "blog", bid, existing.get("slug"), None, client_ip(request))
    return {"ok": True}


DRAFT_ARTICLES = [
    {
        "title": "What is a Digital Signature Certificate?",
        "slug": "what-is-digital-signature-certificate",
        "category": "DSC Basics",
        "excerpt": "Understand what a Digital Signature Certificate (DSC) is, how it works under the Information Technology Act, 2000, and why Class 3 DSCs are used across Indian government portals.",
        "seoTitle": "What is a Digital Signature Certificate (DSC)? | SimplDSC",
        "metaDescription": "Learn what a Digital Signature Certificate is in India, its legal validity under the IT Act 2000, USB crypto tokens, and key uses for GST, MCA, and ITR.",
        "featuredImage": "/products/product-class-3-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "class-2-dsc"],
        "content": (
            "<h2>Introduction to Digital Signature Certificates</h2>"
            "<p>A Digital Signature Certificate (DSC) is the electronic equivalent of a physical signature, issued by a licensed Certifying Authority (CA) under the Controller of Certifying Authorities (CCA) framework in India and governed by the Information Technology Act, 2000.</p>"
            "<h2>How a DSC Works</h2>"
            "<p>A DSC uses Public Key Infrastructure (PKI) cryptography to verify the identity of the signer and ensure that the signed document or filing has not been tampered with after signing. The private key is securely stored inside a FIPS-certified USB cryptographic token (such as ePass2003, Watchdata ProxKey, or mToken).</p>"
            "<h2>Common Uses in India</h2>"
            "<ul><li>Income Tax Return (ITR) and tax audit e-filing</li><li>GST registration and monthly return verification</li><li>MCA-21 company incorporation (SPICe+), DIR-3 KYC, and ROC filings</li><li>Government e-tendering on GeM and CPPP portals</li><li>DGFT import/export IEC and ICEGATE customs filings</li></ul>"
        ),
    },
    {
        "title": "How to Apply for DSC Online in India",
        "slug": "how-to-apply-for-dsc-online-india",
        "category": "Application Guide",
        "excerpt": "Step-by-step paperless process to apply for a Class 3 Digital Signature Certificate online in India with Aadhaar/PAN eKYC and video verification.",
        "seoTitle": "How to Apply for DSC Online in India (Step-by-Step) | SimplDSC",
        "metaDescription": "Follow this step-by-step guide to apply for a Digital Signature Certificate online in India using paperless eKYC, PAN, Aadhaar, and video verification.",
        "featuredImage": "/products/product-class-3-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "etender-dsc"],
        "content": (
            "<h2>Step-by-Step Online DSC Application Process</h2>"
            "<p>Applying for a Digital Signature Certificate in India is paperless when completed via Aadhaar or PAN-based eKYC through a licensed Certifying Authority facilitation portal like SimplDSC.</p>"
            "<ol><li><strong>Choose Your DSC Type:</strong> Select Class 3 Individual, Organization, eTender (Signing + Encryption), or DGFT DSC based on your portal requirement.</li>"
            "<li><strong>Submit Applicant Details &amp; Documents:</strong> Enter your PAN, mobile number, email, and upload clear identification documents.</li>"
            "<li><strong>Complete eKYC &amp; Video Verification:</strong> Verify your identity via OTP/eKYC and record a short video verification clip as mandated by CCA guidelines.</li>"
            "<li><strong>Token Dispatch or Download:</strong> Once approved by the Certifying Authority, your certificate is downloaded onto a cryptographic USB token and shipped to your address.</li></ol>"
        ),
    },
    {
        "title": "Class 3 DSC Price in India",
        "slug": "class-3-dsc-price-in-india",
        "category": "Pricing & Plans",
        "excerpt": "Compare Class 3 Digital Signature Certificate prices in India across Individual, Organization, MCA, DGFT, and eTender combo categories with USB token.",
        "seoTitle": "Class 3 DSC Price in India (2026 Guide) | SimplDSC",
        "metaDescription": "Check transparent Class 3 DSC prices in India for Individual, Organization, DGFT, and eTender certificates including USB token and GST.",
        "featuredImage": "/products/product-class-3-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "etender-dsc", "class-2-dsc"],
        "content": (
            "<h2>What Determines Class 3 DSC Pricing?</h2>"
            "<p>The price of a Digital Signature Certificate in India depends on the certificate type (Signing only vs Signing + Encryption combo), applicant category (Individual vs Organization), validity period, and whether a new FIPS-certified USB crypto token is included.</p>"
            "<h2>SimplDSC Transparent Pricing Overview</h2>"
            "<ul><li><strong>Class 3 Organization DSC (Signing + Token):</strong> ₹1,799</li>"
            "<li><strong>Class 3 Individual DSC:</strong> ₹1,999</li>"
            "<li><strong>MCA / ROC Director DSC:</strong> ₹1,999</li>"
            "<li><strong>Class 3 eTender DSC (Signing + Encryption):</strong> ₹2,499</li>"
            "<li><strong>DGFT Digital Signature:</strong> ₹2,499</li>"
            "<li><strong>Document Signer Certificate:</strong> ₹3,999</li></ul>"
        ),
    },
    {
        "title": "How to Renew DSC Online",
        "slug": "how-to-renew-dsc-online",
        "category": "Renewal",
        "excerpt": "Learn when and how to renew an expiring Digital Signature Certificate online in India and whether you can reuse your existing USB crypto token.",
        "seoTitle": "How to Renew DSC Online in India | SimplDSC",
        "metaDescription": "Renew your expiring Class 3, MCA, DGFT, or eTender Digital Signature Certificate online before expiry and reuse your existing USB token where supported.",
        "featuredImage": "/products/product-mca-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "mca-dsc", "etender-dsc"],
        "content": (
            "<h2>When Should You Renew Your DSC?</h2>"
            "<p>A Digital Signature Certificate cannot be extended after expiry; renewing or re-issuing your certificate 15–30 days before the expiry date avoids interruptions in GST, MCA, ITR, or tender submissions.</p>"
            "<h2>Can You Reuse Your Existing USB Token?</h2>"
            "<p>Yes, if you already own a working FIPS-certified USB token (such as ePass2003 or Watchdata ProxKey), a renewed certificate can generally be downloaded onto the same hardware token after completing fresh eKYC and video verification per CCA norms.</p>"
        ),
    },
    {
        "title": "DSC for GST Registration",
        "slug": "dsc-for-gst-registration",
        "category": "GST & Tax",
        "excerpt": "Who needs a Digital Signature Certificate for GST registration and return filing in India, and how to register your DSC on the GST portal.",
        "seoTitle": "DSC for GST Registration & Return Filing | SimplDSC",
        "metaDescription": "Find out when a Class 3 DSC is mandatory for GST registration and GSTR filings in India, required documents, and GST portal registration steps.",
        "featuredImage": "/products/product-class-3-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "class-2-dsc"],
        "content": (
            "<h2>Is DSC Mandatory for GST?</h2>"
            "<p>Under GST rules, companies and Limited Liability Partnerships (LLPs) must verify GST registration applications and returns using a Class 3 Digital Signature Certificate of the authorized signatory, whereas proprietorships and partnerships may also use EVC where permitted.</p>"
            "<h2>Registering Your DSC on the GST Portal</h2>"
            "<p>Ensure the emSigner utility for GST is running, plug in your USB token, log in to the GST portal, navigate to <strong>Register / Update DSC</strong>, select the authorized signatory's PAN, and click <strong>Sign</strong>.</p>"
        ),
    },
    {
        "title": "DSC for Income Tax Filing",
        "slug": "dsc-for-income-tax-filing",
        "category": "GST & Tax",
        "excerpt": "How to use a Class 3 Digital Signature Certificate for Income Tax e-filing, tax audit reports (Form 3CA/3CB), and e-verifying ITRs on the Income Tax portal.",
        "seoTitle": "DSC for Income Tax Filing (ITR & Tax Audit) | SimplDSC",
        "metaDescription": "Complete guide to using a Class 3 DSC for Income Tax e-filing, tax audits, and registering your DSC on the Indian Income Tax portal.",
        "featuredImage": "/products/product-class-3-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "mca-dsc"],
        "content": (
            "<h2>Who Needs a DSC for Income Tax?</h2>"
            "<p>Companies and taxpayers subject to statutory tax audit under Section 44AB are required to verify their Income Tax Returns and audit reports using a valid Digital Signature Certificate.</p>"
            "<h2>Registering DSC on the e-Filing Portal</h2>"
            "<p>Install the emBridge utility provided on the Income Tax e-Filing portal, connect your USB crypto token, go to <strong>My Profile &gt; Register DSC</strong>, enter your token PIN, and complete registration.</p>"
        ),
    },
    {
        "title": "Individual vs Organization DSC",
        "slug": "individual-vs-organization-dsc",
        "category": "DSC Basics",
        "excerpt": "Compare Individual DSC and Organization DSC in India: key differences, required documents, and which certificate you need for ITR, MCA, GST, or tenders.",
        "seoTitle": "Individual vs Organization DSC: Key Differences | SimplDSC",
        "metaDescription": "Compare Individual DSC vs Organization DSC in India. Learn document requirements, legal purpose, and which DSC fits directors, proprietors, and companies.",
        "featuredImage": "/products/product-class-2-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "class-2-dsc", "etender-dsc"],
        "content": (
            "<h2>Individual DSC</h2>"
            "<p>An Individual DSC validates the identity of a person (name and PAN) without embedding a company name. It is commonly used by individuals, proprietors, partners, and directors for personal ITR, DIN/DIR-3 KYC, and SPICe+ filings.</p>"
            "<h2>Organization DSC</h2>"
            "<p>An Organization DSC binds both the authorized signatory's identity and the registered organization's name. It requires company registration proof, GST/PAN, and an authorization letter or board resolution, and is widely used for corporate e-tendering and institutional filings.</p>"
        ),
    },
    {
        "title": "Documents Required for DSC",
        "slug": "documents-required-for-dsc",
        "category": "Application Guide",
        "excerpt": "Checklist of documents required for Individual, Organization, eTender, and DGFT Digital Signature Certificates in India.",
        "seoTitle": "Documents Required for DSC Application in India | SimplDSC",
        "metaDescription": "Check the complete list of documents required for Individual, Organization, MCA Director, eTender, and DGFT Digital Signature Certificates.",
        "featuredImage": "/products/product-mca-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "class-2-dsc", "dgft-dsc"],
        "content": (
            "<h2>Documents for Individual DSC</h2>"
            "<ul><li>PAN Card copy</li><li>Aadhaar Card / Passport / Driving License (Address &amp; Identity Proof)</li><li>Passport-size photograph</li><li>Active mobile number and email ID for OTP &amp; video verification</li></ul>"
            "<h2>Additional Documents for Organization &amp; DGFT DSC</h2>"
            "<ul><li>Certificate of Incorporation / Partnership Deed / GST Registration</li><li>Organization PAN Card</li><li>Board Resolution or Authorization Letter signed by a Director/Partner</li><li>IEC Certificate (for DGFT DSC)</li></ul>"
        ),
    },
    {
        "title": "How to Install DSC USB Token",
        "slug": "how-to-install-dsc-usb-token",
        "category": "Technical Guides",
        "excerpt": "How to install drivers for ePass2003, Watchdata ProxKey, and mToken USB crypto tokens on Windows and verify your DSC certificate.",
        "seoTitle": "How to Install DSC USB Token Drivers (ePass2003, ProxKey) | SimplDSC",
        "metaDescription": "Step-by-step instructions to install ePass2003, ProxKey, and mToken DSC USB drivers on Windows, check your certificate, and troubleshoot common issues.",
        "featuredImage": "/products/product-etender-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "etender-dsc"],
        "content": (
            "<h2>Installing Your USB Token Driver</h2>"
            "<ol><li>Insert the USB cryptographic token (ePass2003, Watchdata ProxKey, or mToken) into a USB port on your Windows PC.</li>"
            "<li>Open <strong>This PC</strong> and double-click the virtual CD drive that appears for your token.</li>"
            "<li>Run the setup installer as Administrator and follow the on-screen prompts.</li>"
            "<li>Open the Token Manager utility and enter your User PIN to view your installed Digital Signature Certificate.</li></ol>"
        ),
    },
    {
        "title": "How to Sign PDF Using DSC",
        "slug": "how-to-sign-pdf-using-dsc",
        "category": "Technical Guides",
        "excerpt": "Learn how to digitally sign a PDF document using your Class 3 USB token in Adobe Acrobat Reader and verify the green checkmark signature.",
        "seoTitle": "How to Sign a PDF Using DSC Token (Step-by-Step) | SimplDSC",
        "metaDescription": "Step-by-step guide to digitally signing PDF files, invoices, and contracts using your Class 3 DSC USB token in Adobe Acrobat Reader.",
        "featuredImage": "/products/product-document-signer-dsc-card.webp",
        "relatedProductSlugs": ["class-3-dsc", "document-signer-dsc"],
        "content": (
            "<h2>Signing a PDF in Adobe Acrobat Reader</h2>"
            "<ol><li>Plug in your DSC USB token and ensure the token driver is installed.</li>"
            "<li>Open your PDF in Adobe Acrobat Reader and select <strong>All Tools &gt; Use a certificate &gt; Digitally sign</strong>.</li>"
            "<li>Drag a rectangle on the page where you want your digital signature block to appear.</li>"
            "<li>Select your Digital Signature Certificate from the list, click <strong>Continue</strong>, enter your USB token PIN, and save the signed PDF.</li></ol>"
        ),
    },
]


async def seed_draft_blogs():
    """Seed the 10 initial DSC articles in draft status if not already present."""
    now = now_iso()
    for art in DRAFT_ARTICLES:
        existing = await db.blogs.find_one({"slug": art["slug"]})
        if not existing:
            await db.blogs.insert_one({
                "id": new_id(),
                **art,
                "author": "SimplDSC Editorial Team",
                "status": "draft",
                "publishedAt": None,
                "createdAt": now,
                "updatedAt": now,
            })

