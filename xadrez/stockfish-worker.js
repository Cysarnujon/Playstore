// Stockfish 19 lite single-threaded. Loaded inside a same-origin wrapper worker.
const SOURCES = [
  "https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/",
  "https://unpkg.com/stockfish@19.0.1/bin/"
];
let loaded = false;
let lastError = null;
for (const base of SOURCES) {
  try {
    self.Module = {
      locateFile(path) {
        return new URL(path, base).href;
      }
    };
    importScripts(base + "stockfish-19-lite-single.js");
    loaded = true;
    break;
  } catch (error) {
    lastError = error;
  }
}
if (!loaded) {
  self.postMessage("engineerror " + (lastError && lastError.message ? lastError.message : "Não foi possível baixar o Stockfish."));
}
