// ATLAS — mapa geográfico mundial baseado em OpenStreetMap.
// A cartografia é uma camada independente da simulação: locais fictícios antigos
// não são posicionados em coordenadas reais sem uma associação geográfica explícita.
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const PHOTON_URL = "https://photon.komoot.io/api/";
let map = null;
let mapPromise = null;
let statusElement = null;
let selectedPlaceId = null;
let places = [];
let characters = [];
let placeSelectCallback = () => {};
let buildings = [];
let buildingMarkers = new Map();
let buildingCreateCallback = () => {};
let placementMode = false;
let maplibre = null;

function setStatus(message) {
  if (statusElement) statusElement.textContent = message;
}

function hasCoordinates(value) {
  return Number.isFinite(value?.longitude) && Number.isFinite(value?.latitude)
    && value.longitude >= -180 && value.longitude <= 180
    && value.latitude >= -90 && value.latitude <= 90;
}

async function searchWorldPlace(query) {
  const response = await fetch(PHOTON_URL + "?q=" + encodeURIComponent(query) + "&limit=1&lang=pt");
  if (!response.ok) throw new Error("O serviço de busca geográfica está indisponível.");
  const data = await response.json();
  const feature = data.features?.[0];
  if (!feature?.geometry?.coordinates) throw new Error("Nenhum lugar encontrado com esse nome.");
  const [longitude, latitude] = feature.geometry.coordinates;
  const name = feature.properties?.name || query;
  map.flyTo({ center: [longitude, latitude], zoom: 14, essential: true });
  setStatus("Local encontrado: " + name + ". Dados cartográficos © OpenStreetMap contributors.");
}

function bindSearch() {
  const input = document.getElementById("atlasMapSearch");
  if (!input || input.dataset.worldMapBound) return;
  input.dataset.worldMapBound = "1";
  input.addEventListener("keydown", async (event) => {
    if (event.key !== "Enter") return;
    const query = input.value.trim();
    if (!query || !map) return;
    setStatus("Procurando " + query + " no mundo…");
    try {
      await searchWorldPlace(query);
    } catch (error) {
      setStatus(error.message || "Não foi possível localizar esse lugar.");
    }
  });
}

function renderBuildingMarkers() {
  if (!map || !map.isStyleLoaded() || !maplibre?.Marker) return;
  const activeIds = new Set();
  for (const building of buildings) {
    if (!hasCoordinates(building) || !building.id) continue;
    activeIds.add(building.id);
    let marker = buildingMarkers.get(building.id);
    if (!marker) {
      const element = document.createElement("button");
      element.type = "button";
      element.className = "atlas-game-marker";
      marker = new maplibre.Marker({ element, anchor: "bottom" });
      buildingMarkers.set(building.id, marker);
    }
    const element = marker.getElement();
    element.textContent = building.icon || "🏠";
    element.title = building.name || "Construção";
    element.setAttribute("aria-label", building.name || "Construção");
    marker.setLngLat([building.longitude, building.latitude]).addTo(map);
  }
  for (const [id, marker] of buildingMarkers) {
    if (!activeIds.has(id)) { marker.remove(); buildingMarkers.delete(id); }
  }
}

function setPlacementMode(enabled) {
  placementMode = Boolean(enabled);
  const button = document.getElementById("atlasPlaceBuilding");
  if (button) {
    button.classList.toggle("active", placementMode);
    button.textContent = placementMode ? "Toque no mapa…" : "＋ Construir no mapa";
    button.setAttribute("aria-pressed", String(placementMode));
  }
  if (map?.getCanvas()) map.getCanvas().style.cursor = placementMode ? "crosshair" : "";
  setStatus(placementMode ? "Modo construção ativo: toque no ponto exato do mapa." : "Modo construção encerrado.");
}

function bindBuildingControls() {
  const button = document.getElementById("atlasPlaceBuilding");
  if (button && !button.dataset.bound) {
    button.dataset.bound = "1";
    button.addEventListener("click", () => setPlacementMode(!placementMode));
  }
  for (const [id, delta] of [["atlasZoomIn", 1], ["atlasZoomOut", -1]]) {
    const control = document.getElementById(id);
    if (control && !control.dataset.bound) {
      control.dataset.bound = "1";
      control.addEventListener("click", () => { if (map) map.zoomTo(map.getZoom() + delta, { duration: 250 }); });
    }
  }
  const center = document.getElementById("atlasMapCenter");
  if (center && !center.dataset.bound) {
    center.dataset.bound = "1";
    center.addEventListener("click", () => map?.easeTo({ center: [0, 20], zoom: 1.15, duration: 500 }));
  }
}

export function updateAtlasMapBuildings(next, onCreate) {
  buildings = Array.isArray(next) ? next : [];
  if (typeof onCreate === "function") buildingCreateCallback = onCreate;
  renderBuildingMarkers();
}

function addGameOverlays() {
  // Só adiciona entidades que já possuam coordenadas geográficas explícitas.
  // A cidade fictícia em grade não pode ser projetada sobre um local real.
  if (!map) return;
  const features = [];
  for (const place of places) {
    if (!hasCoordinates(place)) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [place.longitude, place.latitude] },
      properties: { id: place.id, name: place.name || place.displayName || "Local" }
    });
  }
  map.getSource("atlas-places")?.setData({ type: "FeatureCollection", features });
  renderBuildingMarkers();
}

export function updateAtlasMapPlaces(next, selected, callback) {
  places = Array.isArray(next) ? next : [];
  selectedPlaceId = selected || null;
  if (typeof callback === "function") placeSelectCallback = callback;
  addGameOverlays();
}

export function updateAtlasMapCharacters(next) {
  characters = Array.isArray(next) ? next : [];
  // Personagens sem longitude/latitude permanecem no cenário legado do jogo.
}

export function focusAtlasPlace(id) {
  const place = places.find((item) => item.id === id);
  if (!place || !hasCoordinates(place) || !map) return false;
  selectedPlaceId = id;
  map.flyTo({ center: [place.longitude, place.latitude], zoom: 17, essential: true });
  return true;
}

export async function initializeAtlasMap(next = places, selected = selectedPlaceId, callback = placeSelectCallback, chars = characters, nextBuildings = buildings, onBuildingCreate = buildingCreateCallback) {
  places = Array.isArray(next) ? next : [];
  selectedPlaceId = selected || null;
  if (typeof callback === "function") placeSelectCallback = callback;
  characters = Array.isArray(chars) ? chars : [];
  buildings = Array.isArray(nextBuildings) ? nextBuildings : [];
  if (typeof onBuildingCreate === "function") buildingCreateCallback = onBuildingCreate;
  const container = document.getElementById("atlasRealMap");
  statusElement = document.getElementById("atlasMapStatus");
  if (!container) return;

  if (!mapPromise) {
    mapPromise = (async () => {
      setStatus("Carregando o mapa mundial e os dados do OpenStreetMap…");
      try {
        const module = await import("https://esm.sh/maplibre-gl@5.6.2");
        const maplibregl = module.default || module;
        maplibre = maplibregl;
        map = new maplibregl.Map({
          container,
          style: STYLE_URL,
          center: [0, 20],
          zoom: 1.15,
          minZoom: 0,
          maxZoom: 20,
          maxPitch: 70,
          pitch: 0,
          renderWorldCopies: true,
          attributionControl: true
        });
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
        map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }), "bottom-left");
        map.on("load", () => {
          map.addSource("atlas-places", {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] }
          });
          map.addLayer({
            id: "atlas-places-circles",
            type: "circle",
            source: "atlas-places",
            paint: {
              "circle-radius": 7,
              "circle-color": "#315d42",
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 2
            }
          });
          map.on("click", "atlas-places-circles", (event) => {
            const id = event.features?.[0]?.properties?.id;
            if (id) placeSelectCallback(id);
          });
          map.on("mouseenter", "atlas-places-circles", () => { map.getCanvas().style.cursor = "pointer"; });
          map.on("mouseleave", "atlas-places-circles", () => { map.getCanvas().style.cursor = ""; });
          map.on("click", (event) => {
            if (!placementMode) return;
            const name = document.getElementById("atlasBuildingName")?.value.trim() || ("Construção " + (buildings.length + 1));
            const type = document.getElementById("atlasBuildingType")?.value || "house";
            const icons = { house: "🏠", apartment: "🏢", shop: "🏪", office: "🏬", school: "🏫", hospital: "🏥", park: "🌳" };
            buildingCreateCallback({
              id: "building-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
              name: name.slice(0, 60), type, icon: icons[type] || "🏠",
              longitude: event.lngLat.lng, latitude: event.lngLat.lat
            });
            setPlacementMode(false);
          });
          addGameOverlays();
          renderBuildingMarkers();
          bindBuildingControls();
          setStatus("Mapa mundial carregado. Explore continentes, países, cidades, estradas e edifícios; amplie para ver mais detalhes. Dados © OpenStreetMap contributors.");
        });
        map.on("error", (event) => {
          const message = event.error?.message || "Falha ao carregar os dados cartográficos.";
          setStatus("O mapa não conseguiu carregar: " + message + " Verifique sua conexão e tente novamente.");
        });
        bindSearch();
        return map;
      } catch (error) {
        mapPromise = null;
        setStatus("Não foi possível iniciar o mapa mundial. Verifique a conexão e tente novamente.");
        throw error;
      }
    })();
  } else {
    bindSearch();
    bindBuildingControls();
    renderBuildingMarkers();
  }

  try {
    await mapPromise;
    requestAnimationFrame(() => map?.resize());
  } catch {
    // A mensagem de falha já foi apresentada ao usuário.
  }
}
