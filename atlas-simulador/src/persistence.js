const DATABASE_NAME = "atlas-life-simulator";
const DATABASE_VERSION = 1;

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
  if (!("indexedDB" in globalThis)) return Promise.reject(new Error("Este navegador não oferece IndexedDB."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("worlds")) database.createObjectStore("worlds", { keyPath: "id" });
      if (!database.objectStoreNames.contains("metadata")) database.createObjectStore("metadata", { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Não foi possível abrir o banco local."));
    request.onblocked = () => reject(new Error("Feche outras abas do ATLAS para atualizar o armazenamento."));
  });
}

export async function saveWorld(world) {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(["worlds", "metadata"], "readwrite");
    transaction.objectStore("worlds").put(world);
    transaction.objectStore("metadata").put({ key: "activeWorldId", value: world.id });
    await transactionDone(transaction);
    return true;
  } finally {
    database.close();
  }
}

export async function loadWorld() {
  const database = await openDatabase();
  try {
    const read = database.transaction("metadata", "readonly");
    const metadata = await requestResult(read.objectStore("metadata").get("activeWorldId"));
    if (!metadata) return null;
    const transaction = database.transaction("worlds", "readonly");
    return await requestResult(transaction.objectStore("worlds").get(metadata.value)) || null;
  } finally {
    database.close();
  }
}

export async function hasSavedWorld() {
  return Boolean(await loadWorld());
}
