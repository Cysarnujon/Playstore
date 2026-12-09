// Stockfish.js 19 lite single-threaded: small download and no cross-origin isolation requirement.
const ENGINE_BASE = "https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/";
self.Module = {
  locateFile(path) {
    return ENGINE_BASE + path;
  }
};
importScripts(ENGINE_BASE + "stockfish-19-lite-single.js");
