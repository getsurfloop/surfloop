// Rascunho do anúncio, guardado só neste dispositivo (IndexedDB, porque inclui as fotos).
// Assim nada se perde se a pessoa fechar a página, criar conta ou tiver de confirmar o email.
const DB = "surfloop", STORE = "rascunho", KEY = "anuncio", DAYS = 30;

function store(mode, fn){
  return new Promise((res, rej) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction(STORE, mode), q = fn(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); res(q.result); };
      tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
    };
  });
}
export const saveDraft = d => store("readwrite", s => s.put({ ...d, at: Date.now() }, KEY)).catch(() => {});
export const clearDraft = () => store("readwrite", s => s.delete(KEY)).catch(() => {});
export async function loadDraft(){
  try {
    const d = await store("readonly", s => s.get(KEY));
    if (d && Date.now() - d.at > DAYS * 864e5) { await clearDraft(); return null; }
    return d || null;
  } catch { return null; }
}
