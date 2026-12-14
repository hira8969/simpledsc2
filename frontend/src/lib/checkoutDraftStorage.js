// Persists incomplete DSC checkout step and attached document files across modal close / page navigation.

const DRAFT_LIST_KEY = "sd_checkout_progress_map";
const IDB_NAME = "sd_checkout_files_db";
const IDB_STORE = "files";

export function getProductDraftKey(product) {
  return String(product?.id || product?.slug || "default");
}

function readDraftMap() {
  try {
    const raw = localStorage.getItem(DRAFT_LIST_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeDraftMap(map) {
  try {
    localStorage.setItem(DRAFT_LIST_KEY, JSON.stringify(map || {}));
  } catch {
    // ignore storage quota errors
  }
}

export function saveCheckoutDraft(product, { step = 0, uploaded = {}, order = null } = {}) {
  if (!product) return;
  const key = getProductDraftKey(product);
  const map = readDraftMap();
  map[key] = {
    key,
    product: {
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      price: product.price,
      validity: product.validity,
      imageUrl: product.imageUrl,
      requiredDocuments: product.requiredDocuments,
    },
    step,
    uploaded,
    orderId: order?.orderId || map[key]?.orderId || null,
    updatedAt: new Date().toISOString(),
  };
  writeDraftMap(map);
}

export function loadCheckoutDraft(product) {
  if (!product) return null;
  const key = getProductDraftKey(product);
  const map = readDraftMap();
  return map[key] || null;
}

export function getLatestCheckoutDraft() {
  const map = readDraftMap();
  const entries = Object.values(map).filter((d) => d && d.step >= 1 && d.step < 3 && d.product);
  if (entries.length === 0) return null;
  entries.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  return entries[0];
}

export function clearCheckoutDraft(product) {
  const key = getProductDraftKey(product);
  const map = readDraftMap();
  delete map[key];
  writeDraftMap(map);
  clearDraftFiles(key).catch(() => {});
}

function openFilesDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDraftFile(productKey, docType, file) {
  try {
    const db = await openFilesDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put({ productKey, docType, file, name: file.name, type: file.type }, `${productKey}::${docType}`);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore IndexedDB errors
  }
}

export async function removeDraftFile(productKey, docType) {
  try {
    const db = await openFilesDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(`${productKey}::${docType}`);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function loadDraftFiles(productKey) {
  const files = {};
  const names = {};
  try {
    const db = await openFilesDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => {
        for (const rec of req.result || []) {
          if (rec?.productKey === productKey && rec?.docType && rec?.file) {
            files[rec.docType] = rec.file;
            names[rec.docType] = rec.name || rec.file.name || "Uploaded File";
          }
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // ignore
  }
  return { files, names };
}

export async function clearDraftFiles(productKey) {
  try {
    const db = await openFilesDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        for (const k of req.result || []) {
          if (String(k).startsWith(`${productKey}::`)) {
            store.delete(k);
          }
        }
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

