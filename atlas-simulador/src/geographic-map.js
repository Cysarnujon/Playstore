const BOUNDS = "-51.57%2C-27.23%2C-51.42%2C-27.11";
const MAP_URL = "https://www.openstreetmap.org/export/embed.html?bbox=" + BOUNDS + "&layer=mapnik&marker=-27.17%2C-51.50";
const FULL_URL = "https://www.openstreetmap.org/#map=13/-27.17/-51.50";

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  if (!container) return;

  let frame = container.querySelector("iframe");
  if (!frame) {
    container.replaceChildren();
    frame = document.createElement("iframe");
    frame.title = "Mapa geográfico de Joaçaba e Herval d’Oeste";
    frame.src = MAP_URL;
    frame.loading = "eager";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    frame.setAttribute("aria-label", "Mapa interativo OpenStreetMap");
    frame.style.cssText = "display:block;width:100%;height:100%;min-height:340px;border:0;";
    container.append(frame);
  }

  const status = document.getElementById("atlasMapStatus");
  if (status) status.textContent = "Mapa OpenStreetMap de Joaçaba e Herval d’Oeste. Use os controles + e − ou arraste o mapa.";

  const reload = document.getElementById("atlasMapCenter");
  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.addEventListener("click", () => {
      frame.src = MAP_URL + "&refresh=" + Date.now();
      if (status) status.textContent = "Recarregando o mapa…";
    });
  }

  const flat = document.getElementById("atlasMapFlat");
  if (flat && !flat.dataset.bound) {
    flat.dataset.bound = "true";
    flat.textContent = "Abrir mapa completo";
    flat.addEventListener("click", () => window.open(FULL_URL, "_blank", "noopener"));
  }

  const threeD = document.getElementById("atlasMap3d");
  if (threeD && !threeD.dataset.bound) {
    threeD.dataset.bound = "true";
    threeD.hidden = true;
  }
}
