const MAP_CENTER = [-51.50, -27.17];
const MAP_ZOOM = 13;
const MAPLIBRE_VERSION = "4.7.1";
let mapInstance = null;
let loadingPromise = null;
let gamePlaces = [];
let selectedPlaceId = null;
let onPlaceSelect = () => {};
const placeMarkers = new Map();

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

// Os pontos são marcadores de jogo distribuídos em torno da região exibida.
// Eles representam Vale do Sol no mapa de referência, não estabelecimentos reais.
function gamePlaceCoordinates(place) {
  const xSpan = 0.030;
  const ySpan = 0.022;
  return [
    MAP_CENTER[0] + ((place.x / 17) - 0.5) * xSpan,
    MAP_CENTER[1] + (0.5 - (place.y / 11)) * ySpan
  ];
}

function renderGamePlaceMarkers(maplibregl) {
  if (!mapInstance) return;
  gamePlaces.forEach((place) => {
    let marker = placeMarkers.get(place.id);
    if (!marker) {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "atlas-game-marker";
      element.textContent = place.icon;
      element.title = place.name + " · " + place.neighborhood + " (local fictício do ATLAS)";
      element.setAttribute("aria-label", "Selecionar " + place.name + ", " + place.neighborhood);
      element.addEventListener("click", () => onPlaceSelect(place.id));
      marker = new maplibregl.Marker({ element, anchor: "bottom" })
        .setLngLat(gamePlaceCoordinates(place))
        .addTo(mapInstance);
      placeMarkers.set(place.id, marker);
    }
    marker.getElement().classList.toggle("selected", place.id === selectedPlaceId);
  });
  for (const [id, marker] of placeMarkers) {
    if (!gamePlaces.some((place) => place.id === id)) {
      marker.remove();
      placeMarkers.delete(id);
    }
  }
}

export function updateAtlasMapPlaces(places, selectedId, selectCallback) {
  gamePlaces = Array.isArray(places) ? places : [];
  selectedPlaceId = selectedId || null;
  if (typeof selectCallback === "function") onPlaceSelect = selectCallback;
  if (mapInstance && window.maplibregl) renderGamePlaceMarkers(window.maplibregl);
}

export function focusAtlasPlace(placeId) {
  const place = gamePlaces.find((item) => item.id === placeId);
  if (!place || !mapInstance) return false;
  mapInstance.flyTo({ center: gamePlaceCoordinates(place), zoom: Math.max(mapInstance.getZoom(), 15), duration: 650 });
  return true;
}

export async function initializeAtlasMap(places = gamePlaces, selectedId = selectedPlaceId, selectCallback = onPlaceSelect) {
  updateAtlasMapPlaces(places, selectedId, selectCallback);
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  const reload = document.getElementById("atlasMapCenter");
  if (!container) return;

  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.textContent = "Recentrar mapa";
    reload.addEventListener("click", () => {
      if (mapInstance) {
        mapInstance.resize();
        mapInstance.flyTo({ center: MAP_CENTER, zoom: MAP_ZOOM });
        if (status) status.textContent = "Mapa recentralizado. Toque nos marcadores para explorar os locais do ATLAS.";
      }
    });
  }

  if (mapInstance) {
    requestAnimationFrame(() => {
      if (mapInstance) {
        mapInstance.resize();
        renderGamePlaceMarkers(window.maplibregl);
      }
    });
    return;
  }

  if (status) status.textContent = "Carregando mapa interativo…";
  try {
    const maplibregl = await loadMapLibre();
    if (!document.getElementById("atlasRealMap") || mapInstance) return;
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
      renderGamePlaceMarkers(maplibregl);
      if (status) status.textContent = "Mapa pronto. Toque nos marcadores coloridos para abrir locais do ATLAS; arraste e use o zoom para explorar.";
    });
    mapInstance.on("error", (event) => {
      if (event?.error && status) status.textContent = "O mapa foi iniciado, mas houve falha ao carregar parte dos mapas. Verifique a conexão.";
    });
    requestAnimationFrame(() => mapInstance && mapInstance.resize());
  } catch (error) {
    if (status) status.textContent = error.message || "Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.";
  }
}
