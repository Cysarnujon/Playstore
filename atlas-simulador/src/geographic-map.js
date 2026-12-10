const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const REGION = { center: [-51.50, -27.17], zoom: 12.2 };
let map = null;
let buildingLayerAdded = false;

function status(message) {
  const node = document.getElementById("atlasMapStatus");
  if (node) node.textContent = message;
}

function add3DBuildings() {
  if (!map || buildingLayerAdded) return;
  const style = map.getStyle();
  const vectorSource = Object.entries(style.sources || {}).find(([, source]) => source.type === "vector");
  if (!vectorSource) {
    status("Mapa carregado. A camada 3D de edifícios não está disponível neste estilo.");
    return;
  }
  const [sourceId] = vectorSource;
  const hasBuildingSource = (style.layers || []).some(layer => layer["source-layer"] === "building");
  if (!hasBuildingSource) {
    status("Mapa carregado. Esta região ainda não possui dados suficientes de edifícios 3D.");
    return;
  }
  const firstSymbol = (style.layers || []).find(layer => layer.type === "symbol");
  try {
    map.addLayer({
      id: "atlas-3d-buildings",
      type: "fill-extrusion",
      source: sourceId,
      "source-layer": "building",
      minzoom: 13,
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: {
        "fill-extrusion-color": "#c8c5b8",
        "fill-extrusion-height": [
          "interpolate", ["linear"], ["zoom"],
          13, 0,
          15, ["coalesce", ["to-number", ["get", "render_height"]], ["to-number", ["get", "height"]], 8]
        ],
        "fill-extrusion-base": [
          "coalesce", ["to-number", ["get", "render_min_height"]],
          ["to-number", ["get", "min_height"]], 0
        ],
        "fill-extrusion-opacity": 0.82
      }
    }, firstSymbol ? firstSymbol.id : undefined);
    buildingLayerAdded = true;
  } catch (error) {
    console.warn("ATLAS: camada 3D indisponível", error);
  }
}

function setView(mode) {
  if (!map) return;
  if (mode === "3d") {
    map.easeTo({ pitch: 58, bearing: -18, duration: 700 });
    map.once("moveend", add3DBuildings);
    add3DBuildings();
    status("Visão 3D ativada. A disponibilidade de prédios depende dos dados cartográficos da região.");
  } else {
    map.easeTo({ pitch: 0, bearing: 0, duration: 700 });
    status("Visão plana ativada. Use os dedos para mover e aproximar o mapa.");
  }
}

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  if (!container) return;
  if (!window.maplibregl) {
    status("Não foi possível carregar o motor do mapa. Verifique a conexão e recarregue a página.");
    return;
  }

  if (!map) {
    status("Carregando mapa geográfico de Joaçaba e Herval d’Oeste…");
    map = new window.maplibregl.Map({
      container,
      style: STYLE_URL,
      center: REGION.center,
      zoom: REGION.zoom,
      pitch: 42,
      bearing: -12,
      maxZoom: 19,
      attributionControl: true,
      cooperativeGestures: true
    });
    map.addControl(new window.maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new window.maplibregl.ScaleControl({ maxWidth: 100, unit: "metric" }), "bottom-left");
    map.on("load", () => {
      status("Mapa real carregado. Arraste para explorar, use dois dedos para zoom e os controles para girar ou inclinar.");
      add3DBuildings();
      map.resize();
    });
    map.on("error", event => {
      const message = event && event.error && event.error.message ? event.error.message : "";
      console.warn("ATLAS mapa:", message);
      if (!map.loaded()) status("O mapa não conseguiu carregar os dados. Verifique a internet e toque em Recarregar mapa.");
    });
  } else {
    map.resize();
  }

  const reload = document.getElementById("atlasMapCenter");
  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.addEventListener("click", () => {
      if (map) {
        map.setStyle(STYLE_URL);
        buildingLayerAdded = false;
        map.once("style.load", () => {
          add3DBuildings();
          status("Mapa atualizado.");
        });
        map.easeTo({ center: REGION.center, zoom: REGION.zoom, pitch: 42, bearing: -12, duration: 500 });
        status("Recarregando mapa…");
      }
    });
  }

  const flat = document.getElementById("atlasMapFlat");
  if (flat && !flat.dataset.bound) {
    flat.dataset.bound = "true";
    flat.addEventListener("click", () => setView("flat"));
  }
  const threeD = document.getElementById("atlasMap3d");
  if (threeD && !threeD.dataset.bound) {
    threeD.dataset.bound = "true";
    threeD.addEventListener("click", () => setView("3d"));
  }
}
