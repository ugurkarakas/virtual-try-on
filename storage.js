// Dolabı tarayıcıda (IndexedDB) saklar; sunucu yok.
const DB = "sanal-kabin";
const STORE = "state";
const KEY = "v1";

function open() {
  return new Promise((res, rej) => {
    if (!("indexedDB" in window)) return rej(new Error("IndexedDB yok"));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const s = t.objectStore(STORE);
    const req = fn(s);
    t.oncomplete = () => { db.close(); res(req?.result); };
    t.onerror = () => { db.close(); rej(t.error); };
  });
}

export const saveState = (data) => tx("readwrite", (s) => s.put(JSON.parse(JSON.stringify(data)), KEY));
export const loadState = () => tx("readonly", (s) => s.get(KEY));
export const clearState = () => tx("readwrite", (s) => s.delete(KEY));
