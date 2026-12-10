const DATABASE_NAME = "atlas-life-simulator";
const DATABASE_VERSION = 1;
const FALLBACK_KEY = "atlas-life-simulator-world";

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Falha ao acessar o armazenamento local."));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Falha ao salvar o mundo."));
    transaction.onabort = () => reject(transaction.error || new Error("O salvamento foi cancelado."));
  });
}

export function openDatabase() {
  if (!globalThis.indexedDB) return Promise.reject(new Error("IndexedDB indisponível."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("worlds")) database.createObjectStore("worlds", { keyPath: "id" });
      if (!database.objectStoreNames.contains("metadata")) database.createObjectStore("metadata", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Não foi possível abrir o banco local."));
    request.onblocked = () => reject(new Error("O banco local está bloqueado."));
  });
}

function saveFallback(world) {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(world));
    return true;
  } catch {
    throw new Error("Não foi possível salvar neste navegador. Verifique o espaço disponível.");
  }
}

function loadFallback() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveWorld(world) {
  let database;
  try {
    database = await openDatabase();
    const transaction = database.transaction(["worlds", "metadata"], "readwrite");
    transaction.objectStore("worlds").put(world);
    transaction.objectStore("metadata").put({ key: "activeWorldId", value: world.id });
    await transactionDone(transaction);
    try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(world)); } catch { /* IndexedDB já salvou com sucesso. */ }
    return true;
  } catch {
    return saveFallback(world);
  } finally {
    if (database) database.close();
  }
}

export async function loadWorld() {
  let database;
  try {
    database = await openDatabase();
    const read = database.transaction("metadata", "readonly");
    const metadata = await requestResult(read.objectStore("metadata").get("activeWorldId"));
    if (!metadata) return loadFallback();
    const transaction = database.transaction("worlds", "readonly");
    const world = await requestResult(transaction.objectStore("worlds").get(metadata.value));
    return world || loadFallback();
  } catch {
    return loadFallback();
  } finally {
    if (database) database.close();
  }
}

export async function hasSavedWorld() {
  return Boolean(await loadWorld());
}
