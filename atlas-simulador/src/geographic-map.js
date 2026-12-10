const CENTER = [-51.5034, -27.1726];
const EMBED_URL = "https://www.openstreetmap.org/export/embed.html?bbox=-51.56%2C-27.22%2C-51.45%2C-27.12&layer=mapnik&marker=-27.1726%2C-51.5034";
let initialized = false;

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  if (!container) return;

  // Use the native OpenStreetMap embed directly. This avoids waiting for
  // MapLibre/WebGL/CDN assets, which frequently fail inside mobile WebViews.
  if (!initialized || !container.querySelector("iframe")) {
    container.replaceChildren();
    const frame = document.createElement("iframe");
    frame.title = "Mapa de Joaçaba e Herval d’Oeste";
    frame.src = EMBED_URL;
    frame.loading = "eager";
    frame.allow = "fullscreen";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.style.cssText = "display:block;width:100%;height:100%;min-height:360px;border:0;background:#e8eee5";
    container.append(frame);
    initialized = true;
  }

  if (status) status.textContent = "Mapa de Joaçaba e Herval d’Oeste · OpenStreetMap · modo 2D";
  const centerButton = document.getElementById("atlasMapCenter");
  if (centerButton && !centerButton.dataset.bound) {
    centerButton.dataset.bound = "true";
    centerButton.addEventListener("click", () => {
      const frame = container.querySelector("iframe");
      if (frame) frame.src = EMBED_URL;
    });
  }
  const flatButton = document.getElementById("atlasMapFlat");
  const threeDButton = document.getElementById("atlasMap3d");
  if (flatButton) flatButton.hidden = true;
  if (threeDButton) threeDButton.hidden = true;
}
