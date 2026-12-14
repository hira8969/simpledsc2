// Shared input sanitizers and validators for Indian DSC checkout & client profile forms.

export const cleanDigits = (val = "", maxLen) => {
  const digits = String(val || "").replace(/\D/g, "");
  return typeof maxLen === "number" ? digits.slice(0, maxLen) : digits;
};

export const cleanIndianMobile = (val = "") => {
  let d = String(val || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d.slice(-10);
};

export const isValidIndianMobile = (val = "") => {
  const d = cleanIndianMobile(val);
  return /^[6-9]\d{9}$/.test(d) && !/^(\d)\1{9}$/.test(d);
};

export const isValidEmail = (val = "") => {
  const s = String(val || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
};

export const cleanPan = (val = "") =>
  String(val || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);

export const isValidPan = (val = "") => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan(val));

export const cleanAadhaar = (val = "") => cleanDigits(val, 12);

export const isValidAadhaar = (val = "") => {
  const d = cleanAadhaar(val);
  return /^[2-9]\d{11}$/.test(d) && !/^(\d)\1{11}$/.test(d);
};

export const cleanPin = (val = "") => cleanDigits(val, 6);

export const isValidPin = (val = "") => /^[1-9][0-9]{5}$/.test(cleanPin(val));

export const isValidGstin = (val = "") =>
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(val || "").trim().toUpperCase());

export const isValidDob = (val = "") => {
  const s = String(val || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dob = new Date(Date.UTC(y, m - 1, d));
  if (
    dob.getUTCFullYear() !== y ||
    dob.getUTCMonth() !== m - 1 ||
    dob.getUTCDate() !== d
  ) {
    return false;
  }
  const now = new Date();
  let age = now.getUTCFullYear() - y;
  const mDiff = now.getUTCMonth() - (m - 1);
  if (mDiff < 0 || (mDiff === 0 && now.getUTCDate() < d)) {
    age -= 1;
  }
  return age >= 18 && age <= 100;
};

export const requiresOrganization = (product) => {
  const haystack = `${product?.name || ""} ${product?.category || ""}`.toLowerCase();
  return /\b(organization|org|corporate|company|document signer)\b/.test(haystack);
};

export function validateApplicantDetails(applicant = {}, { product = null, pinStatus = null } = {}) {
  const errors = {};
  const name = String(applicant.name || "").trim();
  const mobile = cleanIndianMobile(applicant.mobile);
  const email = String(applicant.email || "").trim();
  const pan = cleanPan(applicant.pan);
  const aadhaar = cleanAadhaar(applicant.aadhaar);
  const dob = String(applicant.dob || "").trim();
  const organization = String(applicant.organization || "").trim();
  const address = String(applicant.address || "").trim();
  const city = String(applicant.city || "").trim();
  const state = String(applicant.state || "").trim();
  const pin = cleanPin(applicant.pin);

  if (!name || name.length < 2 || !/^[a-zA-Z\s.'-]{2,100}$/.test(name) || !/[a-zA-Z].*[a-zA-Z]/.test(name)) {
    errors.name = "Enter full name as per PAN (min 2 letters, no numbers)";
  }

  if (!isValidIndianMobile(mobile)) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number (starts with 6–9)";
  }

  if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address (e.g. name@example.com)";
  }

  if (!isValidPan(pan)) {
    errors.pan = "Enter a valid 10-character PAN (e.g. ABCDE1234F)";
  }

  if (!isValidAadhaar(aadhaar)) {
    errors.aadhaar = "Enter a valid 12-digit Aadhaar number (starts with 2–9)";
  }

  if (!isValidDob(dob)) {
    errors.dob = "Enter valid Date of Birth (applicant must be 18+ years)";
  }

  if (requiresOrganization(product) && organization.length < 2) {
    errors.organization = "Organization / Company name is required for this DSC";
  } else if (organization && organization.length < 2) {
    errors.organization = "Organization name must be at least 2 characters";
  }

  if (!address || address.length < 8 || !/[a-zA-Z0-9]{3,}/.test(address)) {
    errors.address = "Enter complete registered address (min 8 characters)";
  }

  if (!city || !/^[a-zA-Z\s.'-]{2,60}$/.test(city)) {
    errors.city = "Enter a valid city name";
  }

  if (!state || !/^[a-zA-Z\s.&'-]{2,60}$/.test(state)) {
    errors.state = "Enter a valid state name";
  }

  if (!isValidPin(pin)) {
    errors.pin = "Enter a valid 6-digit Indian PIN code (e.g. 110001)";
  } else if (pinStatus && pinStatus.pin === pin && pinStatus.state === "invalid") {
    errors.pin = pinStatus.message || "PIN code not found in India Post directory";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const MANDATORY_DOCS = [
  "Applicant PAN Card",
  "Applicant Aadhaar Card / Passport",
];

export const OPTIONAL_DOCS = ["Additional Document"];

export function validateRequiredDocs(requiredDocs = MANDATORY_DOCS, uploaded = {}) {
  const mandatory = requiredDocs && requiredDocs.length > 0 ? requiredDocs : MANDATORY_DOCS;
  const missing = mandatory.filter((docName) => !uploaded?.[docName]);
  return {
    valid: missing.length === 0,
    missing,
  };
}

export function validateCustomerProfile(p = {}) {
  const errors = {};
  const name = String(p.name || "").trim();
  const email = String(p.email || "").trim();
  const pan = String(p.profile?.pan || "").trim();
  const city = String(p.profile?.city || "").trim();
  const state = String(p.profile?.state || "").trim();
  const gstin = String(p.billing?.gstin || "").trim();

  if (!name || name.length < 2 || !/^[a-zA-Z\s.'-]{2,100}$/.test(name)) {
    errors.name = "Enter a valid full name (min 2 letters)";
  }
  if (email && !isValidEmail(email)) {
    errors.email = "Enter a valid email address";
  }
  if (pan && !isValidPan(pan)) {
    errors.pan = "Enter a valid 10-character PAN (e.g. ABCDE1234F)";
  }
  if (city && !/^[a-zA-Z\s.'-]{2,60}$/.test(city)) {
    errors.city = "Enter a valid city name";
  }
  if (state && !/^[a-zA-Z\s.&'-]{2,60}$/.test(state)) {
    errors.state = "Enter a valid state name";
  }
  if (gstin && !isValidGstin(gstin)) {
    errors.gstin = "Enter a valid 15-character GSTIN (e.g. 21ABCDE1234F1Z5)";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
