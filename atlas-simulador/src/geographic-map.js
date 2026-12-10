const MAP_CENTER = [-51.50, -27.17];
const MAP_ZOOM = 13;
const MAPLIBRE_VERSION = "4.7.1";
let mapInstance = null;
let loadingPromise = null;

function loadMapLibre() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const cssHref = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;
    if (!document.querySelector('link[data-atlas-maplibre]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssHref;
      link.dataset.atlasMaplibre = "true";
      document.head.append(link);
    }

    const script = document.createElement("script");
    script.src = `https://unpkg.com/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.js`;
    script.async = true;
    script.onload = () => window.maplibregl
      ? resolve(window.maplibregl)
      : reject(new Error("A biblioteca MapLibre não ficou disponível."));
    script.onerror = () => reject(new Error("Não foi possível baixar o MapLibre. Verifique sua conexão."));
    document.head.append(script);
  }).catch((error) => {
    loadingPromise = null;
    throw error;
  });

  return loadingPromise;
}

export async function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  const reload = document.getElementById("atlasMapCenter");
  const threeD = document.getElementById("atlasMap3d");
  if (!container) return;

  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.textContent = "Recentrar mapa";
    reload.addEventListener("click", () => {
      if (mapInstance) {
        mapInstance.resize();
        mapInstance.flyTo({ center: MAP_CENTER, zoom: MAP_ZOOM });
        if (status) status.textContent = "Mapa recentralizado em Joaçaba e Herval d’Oeste.";
      }
    });
  }
  if (threeD) threeD.hidden = true;

  if (mapInstance) {
    requestAnimationFrame(() => mapInstance && mapInstance.resize());
    return;
  }

  if (status) status.textContent = "Carregando mapa interativo…";
  try {
    const maplibregl = await loadMapLibre();
    if (!document.getElementById("atlasRealMap")) return;
    if (mapInstance) return;

    mapInstance = new maplibregl.Map({
      container,
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      minZoom: 3,
      maxZoom: 19,
      attributionControl: true,
      style: {
        version: 8,
        sources: {
          openstreetmap: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            maxzoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
          }
        },
        layers: [{ id: "openstreetmap", type: "raster", source: "openstreetmap" }]
      }
    });

    mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    mapInstance.on("load", () => {
      mapInstance.resize();
      if (status) status.textContent = "Mapa interativo pronto. Arraste para mover e use os botões ou dois dedos para aproximar.";
    });
    mapInstance.on("error", (event) => {
      if (event?.error && status) status.textContent = "O mapa foi iniciado, mas houve uma falha ao carregar parte dos mapas. Verifique a conexão.";
    });
    requestAnimationFrame(() => mapInstance && mapInstance.resize());
  } catch (error) {
    if (status) status.textContent = error.message || "Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.";
  }
}
