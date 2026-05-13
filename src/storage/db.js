const DB_NAME = 'CueMarkDB';
const DB_VERSION = 1;
const STORE_NAME = 'sessions';
const SESSION_KEY = 'current-session';
const LEGACY_LS_KEY = 'cuemark_session';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

export async function saveSession(data) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(data, SESSION_KEY);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  } catch (e) {
    console.error('Error saving session to IndexedDB:', e);
    throw e;
  }
}

export async function loadSession() {
  try {
    const db = await openDB();
    const req = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(SESSION_KEY);
    return new Promise((resolve, reject) => {
      req.onsuccess = () => { db.close(); resolve(req.result || null); };
      req.onerror = () => { db.close(); reject(req.error); };
    });
  } catch (e) {
    console.error('Error loading session from IndexedDB:', e);
    return null;
  }
}

export async function deleteSession() {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(SESSION_KEY);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  } catch (e) {
    console.error('Error deleting session from IndexedDB:', e);
    throw e;
  }
}

export function isIndexedDBSupported() {
  return 'indexedDB' in window;
}

async function migrateFromLocalStorage() {
  try {
    const raw = localStorage.getItem('cuemark-session');
    if (!raw) return;
    const data = JSON.parse(raw);
    await saveSession(data);
    localStorage.removeItem('cuemark-session');
    console.log('Successfully migrated data from localStorage to IndexedDB');
  } catch (e) {
    console.error('Error migrating from localStorage:', e);
  }
}

export async function initStorage() {
  if (!isIndexedDBSupported()) {
    throw new Error('IndexedDB is not supported in this browser');
  }
  if (localStorage.getItem('cuemark-session')) {
    await migrateFromLocalStorage();
  }
}

export function clearLegacyLocalStorage() {
  try {
    localStorage.removeItem(LEGACY_LS_KEY);
  } catch (e) {
    console.error('Failed to clear session from localStorage:', e);
  }
}
