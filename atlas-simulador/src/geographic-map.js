const CENTER = [-51.5034, -27.1726];
let mapInstance = null;
let mapStatus = null;

function status(message) {
  if (mapStatus) mapStatus.textContent = message;
}

function add3DBuildings(map) {
  const style = map.getStyle();
  const sourceId = Object.keys(style.sources || {}).find((id) => {
    const source = style.sources[id];
    return source && source.type === "vector" && (source.url || "").includes("openfreemap");
  }) || Object.keys(style.sources || {}).find((id) => style.sources[id]?.type === "vector");
  if (!sourceId || map.getLayer("atlas-3d-buildings")) return;
  try {
    map.addLayer({
      id: "atlas-3d-buildings",
      source: sourceId,
      "source-layer": "building",
      type: "fill-extrusion",
      minzoom: 14,
      paint: {
        "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], ["get", "height"], 8], 0, "#d9ded7", 25, "#aebbad", 80, "#879987"],
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], ["get", "height"], 6],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], ["get", "min_height"], 0],
        "fill-extrusion-opacity": 0.88
      }
    });
  } catch (error) {
    console.warn("ATLAS: camada 3D indisponível nesta versão do mapa.", error);
  }
}

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  if (!container) return;
  mapStatus = document.getElementById("atlasMapStatus");
  if (!window.maplibregl) {
    status("Não foi possível carregar o motor do mapa. Verifique a conexão e recarregue a página.");
    return;
  }
  if (!mapInstance) {
    status("Carregando mapa real de Joaçaba e Herval d’Oeste…");
    mapInstance = new window.maplibregl.Map({
      container,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: CENTER,
      zoom: 13,
      pitch: 48,
      bearing: -12,
      maxPitch: 75,
      attributionControl: true,
      cooperativeGestures: true
    });
    mapInstance.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    mapInstance.addControl(new window.maplibregl.ScaleControl({ maxWidth: 110, unit: "metric" }), "bottom-left");
    mapInstance.on("load", () => {
      add3DBuildings(mapInstance);
      status("Mapa carregado · Joaçaba e Herval d’Oeste · dados OpenStreetMap");
    });
    mapInstance.on("error", (event) => {
      if (event?.error) console.warn("ATLAS mapa:", event.error);
      if (!mapInstance?.loaded()) status("Carregando dados do mapa… Se demorar, confira sua conexão.");
    });
  } else {
    mapInstance.resize();
  }
  const centerButton = document.getElementById("atlasMapCenter");
  const flatButton = document.getElementById("atlasMapFlat");
  const threeDButton = document.getElementById("atlasMap3d");
  if (centerButton && !centerButton.dataset.bound) {
    centerButton.dataset.bound = "true";
    centerButton.addEventListener("click", () => mapInstance?.flyTo({ center: CENTER, zoom: 13, pitch: 48, bearing: -12, duration: 900 }));
    flatButton?.addEventListener("click", () => mapInstance?.easeTo({ pitch: 0, bearing: 0, duration: 700 }));
    threeDButton?.addEventListener("click", () => mapInstance?.easeTo({ pitch: 58, bearing: -12, duration: 700 }));
  }
  requestAnimationFrame(() => mapInstance?.resize());
}
