const MAP_CENTER = [-51.50, -27.17];
const MAP_ZOOM = 13;
const MAPLIBRE_VERSION = "4.7.1";
let mapInstance = null;
let loadingPromise = null;
let gamePlaces = [];
let selectedPlaceId = null;
let onPlaceSelect = () => {};
const placeMarkers = new Map();
const characterMarkers = new Map();
let latestCharacters = [];
let latestSimMinutes = 0;
let mapRetryBound = false;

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

// Vale do Sol é uma cidade fictícia posicionada como camada de jogo no mapa geográfico.
function gamePlaceCoordinates(place) {
  const xSpan = 0.030;
  const ySpan = 0.022;
  return [
    MAP_CENTER[0] + ((place.x / 17) - 0.5) * xSpan,
    MAP_CENTER[1] + (0.5 - (place.y / 11)) * ySpan
  ];
}

function coordinatesForPlace(placeId) {
  const place = gamePlaces.find((item) => item.id === placeId) || gamePlaces.find((item) => item.id === "casas");
  return place ? gamePlaceCoordinates(place) : MAP_CENTER;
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
      marker = new maplibregl.Marker({ element, anchor: "center" })
        .setLngLat(gamePlaceCoordinates(place)).addTo(mapInstance);
      placeMarkers.set(place.id, marker);
    }
    marker.getElement().classList.toggle("selected", place.id === selectedPlaceId);
  });
}

function characterCoordinates(character, simMinutes) {
  const travel = character.cityTravel;
  if (!travel) return coordinatesForPlace(character.currentCityPlaceId || "casas");
  const from = coordinatesForPlace(travel.fromPlaceId);
  const to = coordinatesForPlace(travel.toPlaceId);
  const duration = Math.max(1, travel.durationSimMinutes || 1);
  const progress = Math.max(0, Math.min(1, (simMinutes - travel.startedAtSimMinutes) / duration));
  return [from[0] + (to[0] - from[0]) * progress, from[1] + (to[1] - from[1]) * progress];
}

function renderCharacterMarkers(maplibregl) {
  if (!mapInstance) return;
  const activeIds = new Set();
  latestCharacters.forEach((character) => {
    activeIds.add(character.id);
    let marker = characterMarkers.get(character.id);
    if (!marker) {
      const element = document.createElement("div");
      element.className = "atlas-character-marker";
      element.textContent = character.characterKind === "player" ? "👶" : "🧑";
      element.title = character.displayName + " · personagem do ATLAS";
      element.setAttribute("aria-label", character.displayName);
      marker = new maplibregl.Marker({ element, anchor: "center" }).addTo(mapInstance);
      characterMarkers.set(character.id, marker);
    }
    const element = marker.getElement();
    element.textContent = character.characterKind === "player" ? "👶" : "🧑";
    element.title = character.displayName + (character.cityTravel ? " · a caminho de " + (gamePlaces.find((p) => p.id === character.cityTravel.toPlaceId)?.name || "um local") : " · " + (gamePlaces.find((p) => p.id === character.currentCityPlaceId)?.name || "Rua das Famílias"));
    element.classList.toggle("traveling", Boolean(character.cityTravel));
    marker.setLngLat(characterCoordinates(character, latestSimMinutes));
  });
  for (const [id, marker] of characterMarkers) {
    if (!activeIds.has(id)) {
      marker.remove();
      characterMarkers.delete(id);
    }
  }
  if (mapInstance.getSource("atlas-character-routes")) {
    const features = latestCharacters.filter((c) => c.cityTravel).map((c) => ({
      type: "Feature",
      properties: { characterId: c.id },
      geometry: { type: "LineString", coordinates: [coordinatesForPlace(c.cityTravel.fromPlaceId), coordinatesForPlace(c.cityTravel.toPlaceId)] }
    }));
    mapInstance.getSource("atlas-character-routes").setData({ type: "FeatureCollection", features });
  }
}

export function updateAtlasMapPlaces(places, selectedId, selectCallback) {
  gamePlaces = Array.isArray(places) ? places : [];
  selectedPlaceId = selectedId || null;
  if (typeof selectCallback === "function") onPlaceSelect = selectCallback;
  if (mapInstance && window.maplibregl) renderGamePlaceMarkers(window.maplibregl);
}

export function updateAtlasMapCharacters(characters, simMinutes = latestSimMinutes) {
  latestCharacters = Array.isArray(characters) ? characters : [];
  latestSimMinutes = Number.isFinite(simMinutes) ? simMinutes : 0;
  if (mapInstance && window.maplibregl) renderCharacterMarkers(window.maplibregl);
}

export function focusAtlasPlace(placeId) {
  const place = gamePlaces.find((item) => item.id === placeId);
  if (!place || !mapInstance) return false;
  mapInstance.flyTo({ center: gamePlaceCoordinates(place), zoom: Math.max(mapInstance.getZoom(), 15), duration: 650 });
  return true;
}

export async function initializeAtlasMap(places = gamePlaces, selectedId = selectedPlaceId, selectCallback = onPlaceSelect, characters = latestCharacters, simMinutes = latestSimMinutes) {
  updateAtlasMapPlaces(places, selectedId, selectCallback);
  updateAtlasMapCharacters(characters, simMinutes);
  const container = document.getElementById("atlasRealMap");
  const status = document.getElementById("atlasMapStatus");
  const reload = document.getElementById("atlasMapCenter");
  const retry = document.getElementById("atlasMapRetry");
  if (retry && !mapRetryBound) {
    mapRetryBound = true;
    retry.addEventListener("click", () => {
      if (mapInstance) mapInstance.remove();
      mapInstance = null;
      placeMarkers.clear();
      characterMarkers.clear();
      retry.hidden = true;
      if (status) status.textContent = "Tentando carregar o mapa novamente…";
      initializeAtlasMap(gamePlaces, selectedPlaceId, onPlaceSelect, latestCharacters, latestSimMinutes);
    });
  }
  if (!container) return;
  if (reload && !reload.dataset.bound) {
    reload.dataset.bound = "true";
    reload.textContent = "Recentrar mapa";
    reload.addEventListener("click", () => {
      if (mapInstance) {
        mapInstance.resize();
        mapInstance.flyTo({ center: MAP_CENTER, zoom: MAP_ZOOM });
        if (status) status.textContent = "Mapa recentralizado. Toque nos marcadores para explorar a cidade e os personagens.";
      }
    });
  }
  if (mapInstance) {
    requestAnimationFrame(() => {
      if (mapInstance) {
        mapInstance.resize();
        renderGamePlaceMarkers(window.maplibregl);
        renderCharacterMarkers(window.maplibregl);
      }
    });
    return;
  }
  if (status) status.textContent = "Carregando mapa interativo…";
  try {
    const maplibregl = await loadMapLibre();
    if (!document.getElementById("atlasRealMap") || mapInstance) return;
    mapInstance = new maplibregl.Map({
      container, center: MAP_CENTER, zoom: MAP_ZOOM, minZoom: 3, maxZoom: 19,
      attributionControl: true,
      maxTileCacheSize: 64,
      refreshExpiredTiles: false,
      fadeDuration: 0,
      style: {
        version: 8,
        sources: {
          openstreetmap: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256, maxzoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
          }
        },
        layers: [{ id: "openstreetmap", type: "raster", source: "openstreetmap" }]
      }
    });
    mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    mapInstance.on("load", () => {
      mapInstance.addSource("atlas-character-routes", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      mapInstance.addLayer({
        id: "atlas-character-routes-line", type: "line", source: "atlas-character-routes",
        paint: { "line-color": "#7b3fe4", "line-width": 3, "line-dasharray": [2, 2], "line-opacity": 0.85 }
      });
      mapInstance.resize();
      renderGamePlaceMarkers(maplibregl);
      renderCharacterMarkers(maplibregl);
      if (status) status.textContent = "Mapa pronto. Toque nos locais para escolher um destino e enviar um personagem.";
      if (retry) retry.hidden = true;
    });
    mapInstance.on("error", (event) => {
      if (event?.error && status) {
        status.textContent = "Algumas partes do mapa não carregaram. Confira a internet e tente novamente.";
        if (retry) retry.hidden = false;
      }
    });
    requestAnimationFrame(() => mapInstance && mapInstance.resize());
  } catch (error) {
    if (status) status.textContent = error.message || "Não foi possível carregar o mapa. Verifique sua conexão e tente novamente.";
    if (retry) retry.hidden = false;
  }
}
