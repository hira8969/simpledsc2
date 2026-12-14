// Rich, original Indian DSC landing page definitions mapped to real SimplDSC products & backend slugs.
// Never includes fake discounts, fake ratings, or unverified CA accreditation claims.

export const SEO_LANDING_PAGES = {
  "/class-3-dsc": {
    slug: "/class-3-dsc",
    h1: "Class 3 Digital Signature Certificate (DSC) Online India",
    badge: "CCA-Compliant Class 3 DSC",
    title: "Buy Class 3 Digital Signature Certificate Online | SimplDSC",
    description:
      "Apply for a Class 3 Digital Signature Certificate online in India. Paperless Aadhaar/PAN eKYC, FIPS USB crypto token, and transparent pricing for ITR, GST, MCA & e-tendering.",
    intro:
      "As per Controller of Certifying Authorities (CCA) guidelines, Class 3 is the highest and standard level of Digital Signature Certificate in India for Income Tax, GST, MCA-21, EPFO, DGFT, and government e-tendering.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "etender-dsc", "mca-dsc", "class-2-dsc"],
    useCases: [
      "Income Tax Return (ITR) & Statutory Tax Audit e-Filing",
      "GST Registration & Monthly Return Signing",
      "MCA-21 Company Incorporation (SPICe+), DIR-3 KYC & ROC Filings",
      "Government e-Tendering on GeM, CPPP, IREPS & State Portals",
      "PDF Contract, Invoice & Board Resolution Signing",
    ],
    documents: ["PAN Card", "Aadhaar Card / Address Proof", "Passport-size Photograph", "Active Mobile & Email for Video KYC"],
    process: [
      { step: "Select Your Class 3 DSC", detail: "Choose Individual Signing, Organization, or Signing + Encryption Combo based on your portal." },
      { step: "Complete Paperless eKYC", detail: "Submit PAN, Aadhaar, and a short CCA-mandated video verification clip online." },
      { step: "CA Approval & Token Loading", detail: "Once approved by a licensed Certifying Authority, your DSC is loaded onto a certified USB crypto token." },
      { step: "Pan-India Token Delivery", detail: "Receive your ready-to-use FIPS USB token at your doorstep with setup assistance." },
    ],
    faqs: [
      { q: "Is Class 3 DSC valid for all government portals in India?", a: "Yes. Following the CCA discontinuation of Class 2 DSCs, Class 3 Digital Signature Certificates are accepted across Income Tax, GST, MCA, EPFO, Trademark, and e-tendering portals." },
      { q: "What is the price of a Class 3 DSC on SimplDSC?", a: "Class 3 Individual DSC starts at ₹1,999 (incl. GST & USB token), Class 3 Organization DSC starts at ₹1,799, and Class 3 eTender Signing + Encryption Combo is ₹2,499." },
      { q: "Can I use my existing USB token for a new Class 3 DSC?", a: "Yes, compatible FIPS-certified tokens such as ePass2003 and Watchdata ProxKey can be reused for fresh or renewal certificates." },
    ],
    relatedLinks: [
      { label: "Individual DSC", to: "/individual-dsc" },
      { label: "Organization DSC", to: "/organization-dsc" },
      { label: "DSC for e-Tendering", to: "/dsc-for-e-tendering" },
      { label: "Compare DSC Prices", to: "/digital-signature-price" },
    ],
  },

  "/individual-dsc": {
    slug: "/individual-dsc",
    h1: "Individual Digital Signature Certificate (Class 3)",
    badge: "For Individuals, Directors & Professionals",
    title: "Buy Individual DSC Online in India | Class 3 Individual | SimplDSC",
    description:
      "Apply for a Class 3 Individual Digital Signature Certificate online in India. Ideal for ITR filing, GST, MCA Director KYC, and PDF signing with paperless eKYC.",
    intro:
      "An Individual DSC certifies your personal identity (name and PAN) for statutory tax, corporate, and personal electronic filings without requiring company incorporation documents.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "mca-dsc"],
    useCases: [
      "Personal & Proprietorship Income Tax e-Filing",
      "Company Director DIN Application & DIR-3 KYC",
      "GST Registration & Return Verification for Proprietors",
      "Trademark & Patent Online Applications",
      "Digitally Signing PDF Agreements and Invoices",
    ],
    documents: ["PAN Card", "Aadhaar Card", "Passport-size Photograph", "Mobile & Email for OTP & Video Verification"],
    process: [
      { step: "Choose Class 3 Individual DSC", detail: "Select the 1-Year Class 3 Individual DSC plan with ePass2003 USB token." },
      { step: "Fill Applicant Details", detail: "Enter PAN, address, and contact details matching your KYC records." },
      { step: "Verify & Pay Securely", detail: "Complete eKYC verification and pay online via UPI, Cards, or Net Banking." },
      { step: "Receive USB Token", detail: "Your certificate is issued by a licensed CA and dispatched on a secure USB token." },
    ],
    faqs: [
      { q: "Who should buy an Individual DSC instead of an Organization DSC?", a: "Sole proprietors, Chartered Accountants, Company Secretaries, Directors (for personal DIN/DIR-3 KYC), and salaried/individual taxpayers should choose an Individual DSC." },
      { q: "How long does Individual DSC verification take?", a: "With paperless PAN/Aadhaar eKYC and video verification completed, CA approval typically finishes within minutes to a few business hours." },
    ],
    relatedLinks: [
      { label: "Class 3 DSC", to: "/class-3-dsc" },
      { label: "DSC for Income Tax", to: "/dsc-for-income-tax" },
      { label: "DSC for MCA", to: "/dsc-for-mca" },
      { label: "Organization DSC", to: "/organization-dsc" },
    ],
  },

  "/organization-dsc": {
    slug: "/organization-dsc",
    h1: "Organization Digital Signature Certificate (Class 3)",
    badge: "For Companies, LLPs & Firms",
    title: "Buy Organization DSC Online | Company Digital Signature | SimplDSC",
    description:
      "Get a Class 3 Organization Digital Signature Certificate in India for Pvt Ltd companies, LLPs, partnership firms, corporate banking, GST, and government tenders.",
    intro:
      "An Organization DSC binds both the authorized signatory's identity and your registered business entity name, providing institutional trust for corporate compliance and procurement.",
    primaryProductSlug: "class-2-dsc",
    relatedProductSlugs: ["class-2-dsc", "etender-dsc", "document-signer-dsc"],
    useCases: [
      "Corporate Banking & Authorized Signatory Verification",
      "Company & LLP GST Filings",
      "Government & PSU e-Tender Participation",
      "Automated ERP / Bulk Invoice Signing (Document Signer)",
    ],
    documents: ["Signatory PAN & Aadhaar", "Certificate of Incorporation / Partnership Deed", "Company PAN & GST Certificate", "Board Resolution / Authorization Letter"],
    process: [
      { step: "Select Organization or Combo DSC", detail: "Pick Class 3 Organization Signing or Signing + Encryption Combo for tenders." },
      { step: "Upload Entity Documents", detail: "Attach incorporation proof, GST/PAN, and signed authorization letter." },
      { step: "Complete Signatory eKYC", detail: "Authorized representative completes OTP and short video verification." },
      { step: "CA Verification & Dispatch", detail: "Licensed CA verifies organizational credentials and dispatches the USB token." },
    ],
    faqs: [
      { q: "Does an Organization DSC require a Board Resolution?", a: "Yes, companies and LLPs must provide an authorization letter or board resolution naming the authorized signatory." },
      { q: "Which Organization DSC is needed for GeM and CPPP tenders?", a: "Government tender portals require an Organization Class 3 Combo DSC containing both Signing and Encryption certificates." },
    ],
    relatedLinks: [
      { label: "Combo DSC", to: "/combo-dsc" },
      { label: "DSC for e-Tendering", to: "/dsc-for-e-tendering" },
      { label: "DSC for GST", to: "/dsc-for-gst" },
      { label: "Individual DSC", to: "/individual-dsc" },
    ],
  },

  "/dgft-dsc": {
    slug: "/dgft-dsc",
    h1: "DGFT Digital Signature Certificate (Import / Export)",
    badge: "Pre-mapped IEC · ICEGATE Ready",
    title: "Buy DGFT Digital Signature Certificate Online | ICEGATE DSC | SimplDSC",
    description:
      "Apply for a DGFT Class 3 Digital Signature Certificate online in India for Importer-Exporter Code (IEC), DGFT licensing, and ICEGATE customs clearance.",
    intro:
      "A DGFT DSC is configured specifically for Indian importers and exporters to authenticate transactions on the Directorate General of Foreign Trade (DGFT) and ICEGATE customs portals.",
    primaryProductSlug: "dgft-dsc",
    relatedProductSlugs: ["dgft-dsc", "class-2-dsc", "etender-dsc"],
    useCases: [
      "DGFT Portal Login, New IEC & IEC Modification",
      "Advance Authorization, EPCG & RoDTEP Scheme Filings",
      "ICEGATE Customs Shipping Bills & Bill of Entry Signing",
      "Export Duty Drawback & Foreign Trade Licensing",
    ],
    documents: ["Director / Partner PAN & Aadhaar", "IEC Certificate / DGFT Profile Copy", "Company PAN & GST Certificate", "Authorization Letter on Company Letterhead"],
    process: [
      { step: "Select DGFT DSC", detail: "Choose the DGFT Digital Signature plan on mToken crypto USB." },
      { step: "Submit IEC & Company KYC", detail: "Provide your IEC number along with signatory and firm documents." },
      { step: "Video & Email Verification", detail: "Complete statutory CA eKYC verification in minutes." },
      { step: "Use on DGFT & ICEGATE", detail: "Register your issued token on the DGFT / ICEGATE portal and sign filings securely." },
    ],
    faqs: [
      { q: "Can a normal Individual DSC be used on the DGFT portal?", a: "DGFT portal filings require an organization-linked Class 3 DSC mapped to the firm's IEC entity details." },
      { q: "What is the price of a DGFT DSC on SimplDSC?", a: "Our DGFT Digital Signature Certificate (1 Year validity with mToken USB dongle) is ₹2,499 including GST." },
    ],
    relatedLinks: [
      { label: "Organization DSC", to: "/organization-dsc" },
      { label: "DSC USB Token", to: "/dsc-usb-token" },
      { label: "DSC for e-Tendering", to: "/dsc-for-e-tendering" },
    ],
  },

  "/dsc-renewal": {
    slug: "/dsc-renewal",
    h1: "Digital Signature Certificate (DSC) Renewal Online",
    badge: "Fast Renewal · Reuse Existing Token",
    title: "DSC Renewal Online India | Renew Class 3 Digital Signature | SimplDSC",
    description:
      "Renew your expiring Class 3, MCA, DGFT, or eTender Digital Signature Certificate online in India. Keep your compliance uninterrupted and reuse existing USB tokens.",
    intro:
      "Digital Signature Certificates cannot be extended after expiration. Renewing your DSC 15 to 30 days prior to expiry ensures uninterrupted GST, ITR, MCA, and e-tender filings.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "etender-dsc", "mca-dsc", "dgft-dsc"],
    useCases: [
      "Renewing Expiring Class 3 Individual or Organization DSC",
      "MCA / ROC Director DSC Renewal before Annual Filing",
      "eTender & GeM Combo DSC Renewal without Missing Bid Deadlines",
      "DGFT IEC Certificate Renewal for Exporters & Importers",
    ],
    documents: ["PAN Card", "Aadhaar Card / Address Proof", "Existing USB Token (if reusing)", "Company Proof (for Organization / DGFT renewal)"],
    process: [
      { step: "Select Renewal Certificate Type", detail: "Choose the DSC category matching your expiring certificate." },
      { step: "Complete Quick eKYC", detail: "Per CCA rules, every renewal requires fresh Aadhaar/PAN eKYC and video verification." },
      { step: "Download onto Existing or New Token", detail: "Reuse your compatible FIPS USB token or request a new token delivery." },
    ],
    faqs: [
      { q: "Can I renew my DSC after it has already expired?", a: "Yes, you can apply for a fresh issuance under the same category anytime; existing compatible USB tokens can still be reused after clearing the expired certificate." },
      { q: "Are my existing portal registrations preserved after DSC renewal?", a: "Once you receive the renewed certificate, simply update/re-register the new DSC serial on MCA, GST, Income Tax, or GeM portals." },
    ],
    relatedLinks: [
      { label: "Class 3 DSC", to: "/class-3-dsc" },
      { label: "DSC USB Token", to: "/dsc-usb-token" },
      { label: "Compare DSC Prices", to: "/digital-signature-price" },
    ],
  },

  "/dsc-for-gst": {
    slug: "/dsc-for-gst",
    h1: "Digital Signature Certificate (DSC) for GST Filing & Registration",
    badge: "GST Portal Compliant",
    title: "DSC for GST Registration & Return Filing Online | SimplDSC",
    description:
      "Buy Class 3 Digital Signature Certificate for GST registration, GSTR-1, GSTR-3B, and LUT filings in India. Mandatory for companies and LLPs on the GST portal.",
    intro:
      "Companies and LLPs registered under GST in India must authenticate GST registration applications, amendments, and returns using the authorized signatory's Class 3 Digital Signature Certificate.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "class-2-dsc", "mca-dsc"],
    useCases: [
      "New GST Registration Verification (REG-01)",
      "GSTR-1, GSTR-3B & Annual Return GSTR-9 Signing",
      "GST Amendment, Cancellation & LUT Application",
      "Refund Applications & Reply to GST Notices",
    ],
    documents: ["Authorized Signatory PAN & Aadhaar", "Photograph", "Mobile & Email", "Company/LLP Proof (for Organization DSC)"],
    process: [
      { step: "Choose Class 3 DSC", detail: "Select Class 3 Individual (with signatory PAN) or Class 3 Organization DSC." },
      { step: "Complete Online eKYC", detail: "Submit documents and video verification digitally." },
      { step: "Register on GST Portal", detail: "Run emSigner, plug in your USB token, and register your DSC under Dashboard > Register/Update DSC." },
    ],
    faqs: [
      { q: "Is DSC mandatory for all GST taxpayers?", a: "DSC is mandatory for Private Limited, Public Limited, OPC, and LLP entities. Proprietorships and partnerships may use either DSC or EVC." },
      { q: "Which PAN should match the DSC on the GST portal?", a: "The PAN embedded in the DSC must match the PAN of the Authorized Signatory listed on the GST portal." },
    ],
    relatedLinks: [
      { label: "DSC for Income Tax", to: "/dsc-for-income-tax" },
      { label: "DSC for MCA", to: "/dsc-for-mca" },
      { label: "Class 3 DSC", to: "/class-3-dsc" },
    ],
  },

  "/dsc-for-income-tax": {
    slug: "/dsc-for-income-tax",
    h1: "Digital Signature Certificate (DSC) for Income Tax e-Filing",
    badge: "ITR & Tax Audit Ready",
    title: "DSC for Income Tax Filing & Tax Audit Online | SimplDSC",
    description:
      "Apply for a Class 3 Digital Signature Certificate for Income Tax Return (ITR) e-filing, Form 3CA/3CB tax audits, and e-verification on the Income Tax India portal.",
    intro:
      "A Class 3 DSC enables taxpayers, Chartered Accountants, and company signatories to digitally sign and verify Income Tax Returns, tax audit reports, and statutory forms securely.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "mca-dsc"],
    useCases: [
      "Company & LLP Income Tax Return Verification",
      "Tax Audit Reports (Form 3CA / 3CB / 3CD) under Section 44AB",
      "Chartered Accountant Attestation & Statutory Certificates",
      "Form 15CA / 15CB & TDS Portal Filings",
    ],
    documents: ["PAN Card", "Aadhaar Card", "Passport Photograph", "Active Mobile & Email"],
    process: [
      { step: "Order Class 3 Individual DSC", detail: "Apply online in under 5 minutes with transparent ₹1,999 pricing." },
      { step: "Verify Identity", detail: "Complete paperless Aadhaar/PAN OTP and video KYC." },
      { step: "Register on e-Filing Portal", detail: "Install emBridge utility, connect your USB token, and register DSC in My Profile." },
    ],
    faqs: [
      { q: "Who must file Income Tax Returns using a DSC?", a: "All companies and individuals/HUFs/firms whose accounts are subject to tax audit under Section 44AB must verify ITRs using a DSC." },
      { q: "Does the DSC work with the new Income Tax e-Filing 2.0 portal?", a: "Yes, all Class 3 USB tokens issued through SimplDSC work seamlessly with the Income Tax e-Filing portal and emBridge utility." },
    ],
    relatedLinks: [
      { label: "DSC for GST", to: "/dsc-for-gst" },
      { label: "Individual DSC", to: "/individual-dsc" },
      { label: "DSC Renewal", to: "/dsc-renewal" },
    ],
  },

  "/dsc-for-mca": {
    slug: "/dsc-for-mca",
    h1: "Digital Signature Certificate (DSC) for MCA & ROC Filings",
    badge: "MCA-21 & SPICe+ Ready",
    title: "DSC for MCA, ROC & Company Incorporation Online | SimplDSC",
    description:
      "Buy MCA / ROC Director Class 3 Digital Signature Certificate online in India for SPICe+ company incorporation, DIR-3 KYC, AOC-4, and MGT-7 ROC filings.",
    intro:
      "Directors, Designated Partners, and practicing professionals (CA/CS/CMA) require a Class 3 DSC registered on the MCA-21 portal to sign incorporation, DIN, and annual compliance forms.",
    primaryProductSlug: "mca-dsc",
    relatedProductSlugs: ["mca-dsc", "class-3-dsc", "class-2-dsc"],
    useCases: [
      "New Private Limited, OPC & LLP Incorporation (SPICe+ / FiLLiP)",
      "Annual Director KYC (Form DIR-3 KYC)",
      "Annual ROC Filings (AOC-4, MGT-7, ADT-1)",
      "Charge Creation & Modification Forms (CHG-1, CHG-4)",
    ],
    documents: ["Director / Partner PAN Card", "Aadhaar Card", "Passport Photograph", "Mobile & Email"],
    process: [
      { step: "Select MCA / ROC Director DSC", detail: "Pre-configured Class 3 Signing Certificate on compact mToken USB key." },
      { step: "Complete Director eKYC", detail: "Ensure your name and PAN match your DIN / MCA profile." },
      { step: "Associate DSC on MCA-21", detail: "Log in to the MCA portal and associate your new DSC under FO Services > Associate DSC." },
    ],
    faqs: [
      { q: "Do all directors need a DSC for SPICe+ company registration?", a: "Yes, proposed directors and subscribers to the Memorandum & Articles of Association require their own Individual Class 3 DSCs." },
      { q: "What is the price of an MCA Director DSC?", a: "Our MCA / ROC Director DSC (1 Year validity with mToken USB key) is ₹1,999 including GST." },
    ],
    relatedLinks: [
      { label: "Individual DSC", to: "/individual-dsc" },
      { label: "DSC for GST", to: "/dsc-for-gst" },
      { label: "DSC for Income Tax", to: "/dsc-for-income-tax" },
    ],
  },

  "/dsc-for-epfo": {
    slug: "/dsc-for-epfo",
    h1: "Digital Signature Certificate (DSC) for EPFO Employer Portal",
    badge: "EPFO Unified Portal Ready",
    title: "DSC for EPFO Employer Registration & KYC Approval | SimplDSC",
    description:
      "Get a Class 3 Digital Signature Certificate for the EPFO Unified Employer Portal in India to approve employee KYC, PF transfers, and monthly ECR filings.",
    intro:
      "Employers registered with the Employees' Provident Fund Organisation (EPFO) use a Class 3 DSC of the authorized signatory to approve employee UAN/KYC updates and PF transfer claims online.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "class-2-dsc"],
    useCases: [
      "Employee Aadhaar, PAN & Bank KYC Approval on EPFO Portal",
      "Online PF Transfer Claim Attestation",
      "Authorized Signatory Registration on EPFO Unified Portal",
    ],
    documents: ["Authorized Signatory PAN & Aadhaar", "Photograph", "Employer Authorization Letter (for Organization DSC)"],
    process: [
      { step: "Order Class 3 DSC", detail: "Choose Class 3 Individual or Organization Signing DSC." },
      { step: "Complete eKYC & Dispatch", detail: "Finish verification online and receive your FIPS USB crypto token." },
      { step: "Register on EPFO Portal", detail: "Go to Establishment > DSC / e-Sign on the EPFO Employer portal and register your token." },
    ],
    faqs: [
      { q: "Which DSC class works on the EPFO Employer portal?", a: "A Class 3 Signing Digital Signature Certificate on a standard FIPS USB token (ePass2003 / ProxKey / mToken) works on the EPFO portal." },
    ],
    relatedLinks: [
      { label: "Organization DSC", to: "/organization-dsc" },
      { label: "DSC for GST", to: "/dsc-for-gst" },
      { label: "DSC USB Token", to: "/dsc-usb-token" },
    ],
  },

  "/dsc-for-e-tendering": {
    slug: "/dsc-for-e-tendering",
    h1: "Class 3 Digital Signature Certificate for e-Tendering (GeM & CPPP)",
    badge: "Signing + Encryption Combo",
    title: "DSC for e-Tendering, GeM & Government Bids Online | SimplDSC",
    description:
      "Buy Class 3 eTender DSC (Signing & Encryption Combo) on Watchdata ProxKey USB token for GeM, CPPP, IREPS Railways, defense, and state tender portals.",
    intro:
      "Participating in government e-procurement requires a Class 3 Combo DSC containing both a Signing certificate (to sign bids) and an Encryption certificate (to encrypt financial bids before upload).",
    primaryProductSlug: "etender-dsc",
    relatedProductSlugs: ["etender-dsc", "class-2-dsc", "dgft-dsc"],
    useCases: [
      "GeM (Government e-Marketplace) Seller Bid Signing",
      "CPPP (eprocure.gov.in) Central Public Procurement Bids",
      "IREPS Indian Railways & Defense e-Procurement",
      "State PWD, Municipal & PSU e-Tender Portals",
    ],
    documents: ["Signatory PAN & Aadhaar", "Company / Firm Registration & GST", "Authorization Letter on Letterhead"],
    process: [
      { step: "Select Class 3 eTender Combo DSC", detail: "Includes dual Signing + Encryption certificates on Watchdata PROXKey." },
      { step: "Submit Organization & Signatory KYC", detail: "Upload firm proof and authorization letter along with signatory PAN/Aadhaar." },
      { step: "Map DSC on Tender Portal", detail: "Install ProxKey driver + Java/DSC signer utility and enroll your certificate on GeM or CPPP." },
    ],
    faqs: [
      { q: "Why do e-tender portals require Encryption along with Signing?", a: "Encryption protects your bid documents so only the tender opening authority can decrypt them after the bid submission deadline." },
      { q: "What is the price of an eTender Combo DSC?", a: "Class 3 eTender DSC (Signing + Encryption + Watchdata ProxKey token) is ₹2,499 including GST." },
    ],
    relatedLinks: [
      { label: "Combo DSC", to: "/combo-dsc" },
      { label: "Organization DSC", to: "/organization-dsc" },
      { label: "DGFT DSC", to: "/dgft-dsc" },
    ],
  },

  "/dsc-usb-token": {
    slug: "/dsc-usb-token",
    h1: "DSC USB Crypto Tokens (ePass2003, ProxKey & mToken)",
    badge: "FIPS 140-2 Certified Hardware",
    title: "DSC USB Token Online India | ePass2003, ProxKey, mToken | SimplDSC",
    description:
      "Learn about certified cryptographic USB tokens (ePass2003, Watchdata ProxKey, mToken) included with SimplDSC Digital Signature Certificates for tamper-proof key storage.",
    intro:
      "Under CCA regulations in India, Digital Signature private keys must reside inside a FIPS 140-2 Level 2/3 certified cryptographic USB hardware token so keys cannot be copied or exported.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-3-dsc", "etender-dsc", "dgft-dsc", "mca-dsc"],
    useCases: [
      "ePass2003 Auto — Widely used for Class 3 Individual, ITR, GST & MCA",
      "Watchdata PROXKey — Preferred for GeM, CPPP & e-Tendering portals",
      "mToken CryptoID — Compact hardware token for DGFT & MCA Director DSC",
      "Innait Hardware Module — Enterprise Document Signer automated PDF signing",
    ],
    documents: ["Included automatically with every new SimplDSC certificate order"],
    process: [
      { step: "Order DSC with USB Token", detail: "Every SimplDSC product includes an authentic FIPS-certified USB crypto token." },
      { step: "Plug & Install Drivers", detail: "Built-in virtual CD installer works on Windows 10/11 in under a minute." },
      { step: "Secure PIN Protection", detail: "Your private key stays locked inside the hardware chip behind your personal PIN." },
    ],
    faqs: [
      { q: "Do I need to buy a USB token separately?", a: "No, all SimplDSC Digital Signature packages listed on our store include the corresponding certified USB cryptographic token." },
      { q: "Can I reuse an old ePass2003 or ProxKey token?", a: "Yes, if your existing token is undamaged and recognized by its driver utility, it can be reused for renewals." },
    ],
    relatedLinks: [
      { label: "Class 3 DSC", to: "/class-3-dsc" },
      { label: "DSC Renewal", to: "/dsc-renewal" },
      { label: "Resources & Drivers", to: "/resources" },
    ],
  },

  "/digital-signature-price": {
    slug: "/digital-signature-price",
    h1: "Digital Signature Certificate (DSC) Price in India",
    badge: "Transparent INR Pricing · Incl. GST",
    title: "Digital Signature Certificate Price in India (DSC Rates) | SimplDSC",
    description:
      "Compare Digital Signature Certificate prices in India on SimplDSC. Check exact INR pricing for Class 3 Individual (₹1,999), Organization (₹1,799), eTender (₹2,499), and DGFT (₹2,499).",
    intro:
      "SimplDSC offers transparent, all-inclusive INR pricing covering certificate facilitation, certified FIPS USB crypto token hardware, and GST with zero hidden fees.",
    primaryProductSlug: "class-3-dsc",
    relatedProductSlugs: ["class-2-dsc", "class-3-dsc", "mca-dsc", "etender-dsc", "dgft-dsc", "document-signer-dsc"],
    useCases: [
      "Class 3 Organization DSC (Signing + Token) — ₹1,799",
      "Class 3 Individual DSC (ePass2003 Token) — ₹1,999",
      "MCA / ROC Director DSC (mToken) — ₹1,999",
      "Class 3 eTender DSC (Signing + Encryption Combo) — ₹2,499",
      "DGFT Digital Signature (IEC & ICEGATE) — ₹2,499",
      "Document Signer Certificate (Bulk Automated) — ₹3,999",
    ],
    documents: ["PAN Card", "Aadhaar Card", "Photograph", "Organization Proof (only for Organization / eTender / DGFT)"],
    process: [
      { step: "Compare Plans Below", detail: "Review real-time pricing and included USB token hardware for all 6 DSC categories." },
      { step: "Apply Coupons if Applicable", detail: "Enter eligible promo codes directly at checkout." },
      { step: "Pay via UPI, Card or Net Banking", detail: "Instant secure Cashfree checkout with GST invoice generation." },
    ],
    faqs: [
      { q: "Does the displayed DSC price include GST and USB token?", a: "Yes, our listed prices include applicable GST and the certified cryptographic USB token." },
      { q: "Are there any extra payment gateway charges?", a: "No. SimplDSC charges zero extra convenience fee on UPI, Cards, or Net Banking." },
    ],
    relatedLinks: [
      { label: "Full Pricing Table", to: "/pricing" },
      { label: "All DSC Products", to: "/products" },
      { label: "Class 3 DSC", to: "/class-3-dsc" },
    ],
  },

  "/combo-dsc": {
    slug: "/combo-dsc",
    h1: "Class 3 Combo DSC (Signing + Encryption)",
    badge: "Dual Certificate Bundle",
    title: "Buy Class 3 Combo DSC (Signing + Encryption) Online | SimplDSC",
    description:
      "Apply for a Class 3 Combo Digital Signature Certificate (Signing + Encryption) in India for government e-tenders, GeM, CPPP, Railways, and secure document exchange.",
    intro:
      "A Combo DSC bundles two cryptographic certificates—Signing and Encryption—on a single USB hardware token, fulfilling mandatory requirements for government e-procurement and tender bidding.",
    primaryProductSlug: "etender-dsc",
    relatedProductSlugs: ["etender-dsc", "class-3-dsc", "class-2-dsc"],
    useCases: [
      "Dual-Certificate Requirement for GeM & CPPP Tenders",
      "Encrypted Financial Bid Submission & Decryption",
      "State e-Procurement & PSU Vendor Portals",
      "Standard PDF & Portal Document Signing Included",
    ],
    documents: ["Signatory PAN & Aadhaar", "Firm / Company Registration Proof", "Authorization Letter"],
    process: [
      { step: "Select Class 3 eTender Combo DSC", detail: "Includes both Signing & Encryption certificates on Watchdata ProxKey." },
      { step: "Submit KYC & Entity Proof", detail: "Complete paperless eKYC and upload firm documents." },
      { step: "Download Both Certificates to Token", detail: "Both keys are provisioned together onto one USB dongle." },
    ],
    faqs: [
      { q: "What is the difference between a Signing DSC and a Combo DSC?", a: "A Signing DSC contains only a signature key (for ITR, GST, MCA), whereas a Combo DSC includes both Signing and Encryption keys required by e-tendering portals." },
      { q: "Can a Combo DSC also be used for GST and MCA?", a: "Yes, the Signing certificate inside your Combo DSC works on GST, Income Tax, and MCA portals as well." },
    ],
    relatedLinks: [
      { label: "DSC for e-Tendering", to: "/dsc-for-e-tendering" },
      { label: "Organization DSC", to: "/organization-dsc" },
      { label: "Class 3 DSC", to: "/class-3-dsc" },
    ],
  },
};

