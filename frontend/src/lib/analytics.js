// Configurable GA4 & GTM wrapper. No-ops unless env IDs are configured.
// Never sends PII (Aadhaar, PAN, passwords, OTPs, emails, phone numbers).
const GA_ID = process.env.REACT_APP_GA_MEASUREMENT_ID || "";
const GTM_ID = process.env.REACT_APP_GTM_ID || "";

let initialized = false;
let initialPageTracked = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined" || typeof document === "undefined") return;
  initialized = true;

  if (GA_ID && !document.getElementById("ga4-gtag-script")) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    const s = document.createElement("script");
    s.id = "ga4-gtag-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(s);
  }

  if (GTM_ID && !document.getElementById("gtm-loader-script")) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    const s = document.createElement("script");
    s.id = "gtm-loader-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
    document.head.appendChild(s);
  }
}

export function trackPageView(path) {
  try {
    initAnalytics();
    if (!initialPageTracked) {
      initialPageTracked = true;
      return;
    }
    if (typeof window !== "undefined") {
      if (GA_ID && typeof window.gtag === "function") {
        window.gtag("config", GA_ID, { page_path: path, anonymize_ip: true });
      }
      if (GTM_ID && Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: "virtual_page_view", page_path: path });
      }
    }
  } catch (e) { /* silent */ }
}

const PII_KEYS = new Set(["email", "mobile", "phone", "pan", "aadhaar", "password", "otp", "address", "name"]);

function sanitizeParams(params = {}) {
  const safe = {};
  for (const [k, v] of Object.entries(params || {})) {
    if (!PII_KEYS.has(k.toLowerCase()) && v !== undefined) {
      safe[k] = v;
    }
  }
  return safe;
}

export function track(event, params = {}) {
  try {
    initAnalytics();
    const safeParams = sanitizeParams(params);

    // Prevent duplicate purchase events for the same orderId in a session
    if (event === "purchase" && safeParams.orderId && typeof sessionStorage !== "undefined") {
      const key = `sd_tracked_purchase_${safeParams.orderId}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    }

    if (typeof window !== "undefined") {
      if (GA_ID && typeof window.gtag === "function") {
        window.gtag("event", event, safeParams);
      }
      if (GTM_ID && Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event, ...safeParams });
      }
    }
    if (!GA_ID && !GTM_ID && process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.debug("[analytics]", event, safeParams);
    }
  } catch (e) { /* silent */ }
}

export function trackViewItem(product) {
  if (!product) return;
  track("view_item", {
    currency: "INR",
    value: Number(product.price || 0),
    items: [{ item_id: product.slug || product.id, item_name: product.name, item_category: product.category, price: Number(product.price || 0) }],
  });
}

export function trackAddToCart(product) {
  if (!product) return;
  track("add_to_cart", {
    currency: "INR",
    value: Number(product.price || 0),
    items: [{ item_id: product.slug || product.id, item_name: product.name, item_category: product.category, price: Number(product.price || 0) }],
  });
}

export function trackBeginCheckout(product, value) {
  if (!product) return;
  track("begin_checkout", {
    currency: "INR",
    value: Number(value || product.price || 0),
    items: [{ item_id: product.slug || product.id, item_name: product.name, item_category: product.category, price: Number(product.price || 0) }],
  });
}
