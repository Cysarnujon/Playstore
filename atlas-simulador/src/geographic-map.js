const GOOGLE_MAP_EMBED = "https://www.google.com/maps?q=Joa%C3%A7aba%2C%20SC%20e%20Herval%20d%27Oeste%2C%20SC&z=14&output=embed";
const GOOGLE_MAP_PAGE = "https://www.google.com/maps/search/?api=1&query=Joa%C3%A7aba%2C%20SC%20e%20Herval%20d%27Oeste%2C%20SC";

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  if (!container) return;

  if (!container.querySelector("iframe")) {
    const frame = document.createElement("iframe");
    frame.title = "Google Maps — Joaçaba e Herval d’Oeste, Santa Catarina";
    frame.src = GOOGLE_MAP_EMBED;
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    frame.setAttribute("aria-label", frame.title);
    container.replaceChildren(frame);
    if (status) status.textContent = "Google Maps carregado. Use os controles do próprio mapa para mover e aproximar.";
  }

  const reload = document.getElementById("atlasMapCenter");
  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.textContent = "Recarregar Google Maps";
    reload.addEventListener("click", () => {
      const frame = container.querySelector("iframe");
      if (frame) frame.src = GOOGLE_MAP_EMBED;
      if (status) status.textContent = "Google Maps recarregado.";
    });
  }

  const full = document.getElementById("atlasMapFlat");
  if (full && !full.dataset.bound) {
    full.dataset.bound = "true";
    full.textContent = "Abrir no Google Maps";
    full.addEventListener("click", () => window.open(GOOGLE_MAP_PAGE, "_blank", "noopener,noreferrer"));
  }

  const threeD = document.getElementById("atlasMap3d");
  if (threeD) threeD.hidden = true;
}
