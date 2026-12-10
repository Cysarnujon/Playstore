const CENTER = [-27.17, -51.50];
const BOUNDS = [[-27.23, -51.57], [-27.11, -51.42]];
let atlasMap = null;

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  if (!container) return;

  if (!window.L) {
    if (status) status.textContent = "Não foi possível carregar o motor visual do mapa. Verifique a conexão e tente novamente.";
    return;
  }

  if (!atlasMap) {
    container.replaceChildren();
    atlasMap = window.L.map(container, {
      zoomControl: true,
      scrollWheelZoom: true,
      preferCanvas: true
    }).setView(CENTER, 14);

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(atlasMap);

    window.L.marker(CENTER).addTo(atlasMap)
      .bindPopup("<strong>Joaçaba e Herval d’Oeste</strong><br>Santa Catarina, Brasil")
      .openPopup();

    window.L.rectangle(BOUNDS, {
      color: "#526d55",
      weight: 1,
      fill: false,
      dashArray: "5 6"
    }).addTo(atlasMap);

    if (status) status.textContent = "Mapa geográfico carregado. Arraste para explorar, use + e − para aproximar e toque no marcador.";
    atlasMap.on("tileerror", () => {
      if (status) status.textContent = "Algumas imagens do mapa não carregaram. Verifique a conexão; o mapa tentará novamente.";
    });
  }

  requestAnimationFrame(() => atlasMap.invalidateSize());

  const reload = document.getElementById("atlasMapCenter");
  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.addEventListener("click", () => {
      atlasMap.setView(CENTER, 14);
      if (status) status.textContent = "Mapa centralizado em Joaçaba e Herval d’Oeste.";
    });
  }

  const full = document.getElementById("atlasMapFlat");
  if (full && !full.dataset.bound) {
    full.dataset.bound = "true";
    full.textContent = "Ver região";
    full.addEventListener("click", () => atlasMap.fitBounds(BOUNDS));
  }

  const threeD = document.getElementById("atlasMap3d");
  if (threeD) threeD.hidden = true;
}
