import {
  ACTIVITIES, CARE_ACTIONS, NEEDS, advanceWorld, createWorld, formatWorldClock, getActivityOptions, getBaby,
  getCaregiver, getCareOptions, moveCharacter, performActivity, performCare, realMillisecondsToSimMinutes, setClockRunning
} from "./domain.js?v=18";
import { hasSavedWorld, loadWorld, saveWorld } from "./persistence.js";
import { initOfflineSupport } from "./offline.js";
import { CITY, cityTileAt, getCityPlace } from "./city.js";
import { focusAtlasPlace, initializeAtlasMap, updateAtlasMapBuildings, updateAtlasMapCharacters, updateAtlasMapPlaces } from "./geographic-map.js?v=18";

const byId = (id) => document.getElementById(id);
initOfflineSupport();
const state = { world: null, selectedId: null, activeTab: "worldPanel", lastTickAt: 0, lastSaveAt: 0, toastTimer: null, selectedCityPlaceId: "prefeitura", cityInteriorOpen: false };
const startScreen = byId("startScreen");
const gameScreen = byId("gameScreen");

function notify(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function setSaveStatus(message) {
  byId("saveStatus").textContent = message;
}

async function persist() {
  if (!state.world) return;
  try {
    state.world.savedAt = Date.now();
    await saveWorld(state.world);
    setSaveStatus("Salvo neste dispositivo");
  } catch (error) {
    setSaveStatus("Falha no salvamento");
    notify(error.message);
  }
}

function selectedCharacter() {
  return state.world.characters.find((character) => character.id === state.selectedId) || getBaby(state.world);
}

function selectCharacter(characterId) {
  const character = state.world.characters.find((item) => item.id === characterId);
  if (!character) return;
  state.selectedId = characterId;
  render();
}

function activateTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll(".tab-button").forEach((button) => button.classList.toggle("active", button.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    const active = panel.id === tabId;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  if (tabId === "cityPanel") requestAnimationFrame(() => initializeAtlasMap(CITY.places, state.selectedCityPlaceId, selectCityPlace, state.world?.characters || [], state.world?.mapBuildings || [], addMapBuilding));
}

function createActionButtons(container, source) {
  container.replaceChildren();
  const baby = getBaby(state.world);
  const options = getCareOptions(state.world, baby.id);
  options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "action-button";
    button.type = "button";
    button.textContent = option.label + " · " + option.duration + " min";
    button.disabled = !option.enabled;
    button.addEventListener("click", () => runCare(option.id, source));
    container.append(button);
  });
}

async function runCare(actionId, source) {
  const baby = getBaby(state.world);
  const caregiver = getCaregiver(state.world, baby.id);
  try {
    const result = performCare(state.world, actionId, "cmd-" + crypto.randomUUID(), {
      dependentId: baby.id, caregiverId: caregiver.id
    });
    state.world = result.world;
    state.lastTickAt = Date.now();
    await persist();
    render();
    const label = CARE_ACTIONS[actionId].label.replace(/^[^ ]+ /, "");
    notify(label + " concluído. As duas interfaces foram atualizadas.");
  } catch (error) {
    notify(error.message);
  }
}

function runMovement(dx, dy) {
  const character = selectedCharacter();
  try {
    const result = moveCharacter(state.world, character.id, dx, dy, "move-" + crypto.randomUUID());
    state.world = result.world;
    persist();
    render();
  } catch (error) { notify(error.message); }
}

function runActivity(activityId) {
  const character = selectedCharacter();
  try {
    const result = performActivity(state.world, character.id, activityId, "activity-" + crypto.randomUUID());
    state.world = result.world;
    state.lastTickAt = Date.now();
    persist();
    render();
    notify(character.displayName + " concluiu: " + ACTIVITIES[activityId].label.replace(/^[^ ]+ /, "") + ".");
  } catch (error) { notify(error.message); }
}

function createActivityButtons() {
  const container = byId("characterActivities");
  container.replaceChildren();
  const character = selectedCharacter();
  const options = getActivityOptions(state.world, character.id);
  options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "action-button";
    button.type = "button";
    button.textContent = option.label + " · " + option.duration + " min" + (option.id === "play" && !option.enabled ? " · aproxime-se" : "");
    button.disabled = !option.enabled;
    button.addEventListener("click", () => runActivity(option.id));
    container.append(button);
  });
  byId("activityCard").hidden = options.length === 0;
}

function renderScene() {
  const grid = byId("worldGrid");
  grid.replaceChildren();
  const location = state.world.location;
  const peopleByPosition = new Map();
  const decorationsByPosition = new Map((location.decorations || []).map((item) => [item.x + "," + item.y, item]));
  state.world.characters.forEach((character) => {
    peopleByPosition.set(character.position.x + "," + character.position.y, character);
  });
  for (let y = 0; y < location.height; y += 1) {
    for (let x = 0; x < location.width; x += 1) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "world-tile";
      const person = peopleByPosition.get(x + "," + y);
      if (person) {
        tile.classList.add("person");
        if (person.id === state.selectedId) tile.classList.add("selected");
        tile.setAttribute("aria-label", "Selecionar " + person.displayName);
        tile.textContent = person.characterKind === "player" ? "👶" : "🧑‍🍼";
        const name = document.createElement("span");
        name.className = "tile-name";
        name.textContent = person.displayName;
        tile.append(name);
        tile.addEventListener("click", () => {
          selectCharacter(person.id);
          activateTab("characterPanel");
        });
      } else if (decorationsByPosition.has(x + "," + y)) {
        const decoration = decorationsByPosition.get(x + "," + y);
        tile.classList.add("decoration");
        tile.textContent = decoration.icon;
        tile.setAttribute("aria-label", decoration.name);
        const name = document.createElement("span");
        name.className = "tile-name";
        name.textContent = decoration.name;
        tile.append(name);
        tile.disabled = true;
      } else {
        tile.setAttribute("aria-label", "Espaço da casa");
        tile.disabled = true;
      }
      grid.append(tile);
    }
  }
  const selected = selectedCharacter();
  byId("selectionLabel").textContent = "Selecionado: " + selected.displayName;
  byId("worldActionTitle").textContent = "Cuidar de " + getBaby(state.world).displayName;
  createActionButtons(byId("worldActions"), "world");
  createActivityButtons();
  byId("moveCharacterName").textContent = "Mover " + selected.displayName;
  document.querySelectorAll("[data-move]").forEach((button) => { button.disabled = Boolean(selected.activity); });
}


function addMapBuilding(building) {
  if (!state.world || !building) return;
  state.world.mapBuildings ||= [];
  state.world.mapBuildings.push(building);
  updateAtlasMapBuildings(state.world.mapBuildings, addMapBuilding);
  persist();
  notify(building.name + " foi adicionada ao mapa.");
}

function selectCityPlace(placeId) {
  if (!getCityPlace(placeId)) return;
  state.selectedCityPlaceId = placeId;
  state.cityInteriorOpen = false;
  renderCityMap();
  renderCityPlace();
}

function renderCityMap() {
  const grid = byId("cityGrid");
  if (!grid) return;
  grid.replaceChildren();
  const places = new Map(CITY.places.map((place) => [place.x + "," + place.y, place]));
  for (let y = 0; y < CITY.height; y += 1) {
    for (let x = 0; x < CITY.width; x += 1) {
      const place = places.get(x + "," + y);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "city-tile " + (place ? "city-place" : "city-" + cityTileAt(x, y));
      if (place) {
        tile.textContent = place.icon;
        tile.title = place.name;
        tile.setAttribute("aria-label", place.name + " — " + place.neighborhood);
        if (place.id === state.selectedCityPlaceId) tile.classList.add("selected");
        tile.addEventListener("click", () => {
          selectCityPlace(place.id);
        });
      } else {
        tile.textContent = cityTileAt(x, y) === "tree" ? "🌲" : cityTileAt(x, y) === "river" ? "〰️" : cityTileAt(x, y) === "bridge" ? "═" : "";
        tile.disabled = true;
        tile.setAttribute("aria-hidden", "true");
      }
      grid.append(tile);
    }
  }
  const legend = byId("cityLegend");
  legend.textContent = "🌲 Árvores · 〰️ Rio · ═ Ponte · ■ Ruas · 🏢 Locais públicos e comércios";
  updateAtlasMapPlaces(CITY.places, state.selectedCityPlaceId, selectCityPlace);
  updateAtlasMapBuildings(state.world?.mapBuildings || [], addMapBuilding);
}

function startCityTravel() {
  const character = selectedCharacter();
  const destination = getCityPlace(state.selectedCityPlaceId);
  if (!character || !destination) return;
  if (character.cityTravel) { notify(character.displayName + " já está em deslocamento."); return; }
  const originId = character.currentCityPlaceId || "casas";
  if (originId === destination.id) { notify(character.displayName + " já está neste local."); return; }
  const origin = getCityPlace(originId) || getCityPlace("casas");
  const distance = Math.abs(origin.x - destination.x) + Math.abs(origin.y - destination.y);
  character.cityTravel = { fromPlaceId: origin.id, toPlaceId: destination.id, startedAtSimMinutes: state.world.simMinutes, durationSimMinutes: Math.max(5, Math.round(distance * 1.4)) };
  character.status = "indo para " + destination.name;
  updateAtlasMapCharacters(state.world.characters, state.world.simMinutes);
  persist();
  renderCityPlace();
  notify(character.displayName + " começou a caminhar até " + destination.name + ".");
}

function advanceCityTravel() {
  let changed = false;
  state.world.characters.forEach((character) => {
    const travel = character.cityTravel;
    if (!travel) return;
    if (state.world.simMinutes >= travel.startedAtSimMinutes + travel.durationSimMinutes) {
      character.currentCityPlaceId = travel.toPlaceId;
      character.status = "em " + (getCityPlace(travel.toPlaceId)?.name || "um local da cidade");
      delete character.cityTravel;
      changed = true;
      notify(character.displayName + " chegou ao destino.");
    }
  });
  if (state.activeTab === "cityPanel") {
    updateAtlasMapCharacters(state.world.characters, state.world.simMinutes);
    if (changed) renderCityPlace();
  }
}

function renderCityPlace() {
  const place = getCityPlace(state.selectedCityPlaceId) || CITY.places[0];
  byId("cityPlaceName").textContent = place.name;
  byId("cityPlaceMeta").textContent = place.kind + " · " + place.neighborhood;
  byId("cityPlaceDescription").textContent = place.description;
  byId("cityInteriorButton").textContent = state.cityInteriorOpen ? "Voltar ao mapa" : "Ver interior";
  const traveler = selectedCharacter();
  const travelButton = byId("cityTravelButton");
  if (travelButton) {
    travelButton.textContent = traveler.cityTravel ? "Em deslocamento…" : "Enviar " + traveler.displayName + " para este local";
    travelButton.disabled = Boolean(traveler.cityTravel) || traveler.currentCityPlaceId === place.id;
  }
  const panel = byId("cityInterior");
  panel.replaceChildren();
  if (!state.cityInteriorOpen) {
    const hint = document.createElement("p");
    hint.className = "helper-text";
    hint.textContent = "Toque em outro prédio no mapa para conhecer o local. Os interiores são ambientes planejados para futuras visitas e atividades dos personagens.";
    panel.append(hint);
    return;
  }
  const title = document.createElement("h3");
  title.textContent = "Interior — " + place.name;
  panel.append(title);
  const rooms = document.createElement("div");
  rooms.className = "interior-grid";
  place.rooms.forEach((room, index) => {
    const item = document.createElement("div");
    item.className = "interior-room";
    const icons = ["🚪","🪑","📋","🪟","🛋️","📦"];
    const icon = document.createElement("span");
    icon.textContent = icons[index % icons.length];
    const label = document.createElement("strong");
    label.textContent = room;
    item.append(icon, label);
    rooms.append(item);
  });
  panel.append(rooms);
}

function renderNeighborhoods() {
  const list = byId("neighborhoodList");
  list.replaceChildren();
  CITY.neighborhoods.forEach((district) => {
    const item = document.createElement("article");
    item.className = "neighborhood-card";
    const title = document.createElement("strong");
    title.textContent = district.name;
    const description = document.createElement("p");
    description.textContent = district.description;
    item.append(title, description);
    list.append(item);
  });
}

function renderNeeds(character) {
  const list = byId("needsList");
  list.replaceChildren();
  Object.entries(NEEDS).forEach(([key, config]) => {
    const value = Math.round(character.needs[key]);
    const row = document.createElement("div");
    row.className = "need-row";
    const label = document.createElement("span");
    label.textContent = config.label;
    const meter = document.createElement("div");
    meter.className = "meter" + (value <= 20 ? " low" : "");
    const fill = document.createElement("span");
    fill.style.width = value + "%";
    meter.append(fill);
    const number = document.createElement("strong");
    number.textContent = value + "%";
    row.append(label, meter, number);
    list.append(row);
  });
}

function renderCharacter() {
  const character = selectedCharacter();
  const baby = getBaby(state.world);
  const caregiver = getCaregiver(state.world, baby.id);
  byId("characterAvatar").textContent = character.characterKind === "player" ? "👶" : "🧑‍🍼";
  byId("characterName").textContent = character.displayName;
  byId("characterMeta").textContent = character.lifeStage + (character.characterKind === "npc" ? " · responsável NPC" : " · personagem principal");
  byId("characterLocation").textContent = "Local: " + state.world.location.name + " · " + (character.status || "disponível");
  if (character.id === baby.id) {
    renderNeeds(character);
    byId("calmValue").textContent = Math.round(character.calm) + "%";
    byId("calmBar").style.width = character.calm + "%";
    createActionButtons(byId("cardActions"), "card");
    byId("caregiverInfo").textContent = "Responsável: " + caregiver.displayName + ". As ações da carta e do mundo usam a mesma regra de cuidado.";
  } else {
    listCaregiverCard(character);
  }
}

function listCaregiverCard(character) {
  byId("needsList").replaceChildren();
  const note = document.createElement("p");
  note.className = "helper-text";
  note.textContent = "Responsável por Lia · " + (character.available ? "disponível" : "indisponível") + " · Energia: " + Math.round(character.energy ?? 70) + "% · Alimentos preparados: " + (state.world.resources?.foodServings ?? 0) + " · Limpeza da casa: " + Math.round(state.world.location.cleanliness ?? 80) + "%.";
  byId("needsList").append(note);
  byId("calmValue").textContent = "—";
  byId("calmBar").style.width = "0%";
  byId("cardActions").replaceChildren();
  byId("caregiverInfo").textContent = "Selecione Lia no mapa para consultar necessidades e ações de cuidado.";
}

function renderTimeline() {
  const list = byId("timelineList");
  list.replaceChildren();
  const events = [...state.world.events].sort((a, b) => b.occurredAt - a.occurredAt);
  if (!events.length) {
    const empty = document.createElement("div");
    empty.className = "timeline-empty";
    empty.textContent = "Ainda não há acontecimentos registrados.";
    list.append(empty);
    return;
  }
  events.forEach((event) => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    const dot = document.createElement("i");
    dot.className = "timeline-dot";
    const content = document.createElement("div");
    const clock = formatWorldClock(event.occurredAt);
    const title = document.createElement("strong");
    const eventTitles = { world_created: "Início do mundo", care_completed: "Cuidado realizado", need_critical: "Necessidade crítica", character_moved: "Movimentação", activity_completed: "Atividade concluída", npc_care: "Cuidado autônomo" };
    title.textContent = eventTitles[event.type] || "Acontecimento";
    const description = document.createElement("p");
    description.textContent = "Dia " + clock.day + " · " + clock.time + " — " + event.summary;
    content.append(title, description);
    item.append(dot, content);
    list.append(item);
  });
}

function renderClock() {
  const clock = formatWorldClock(state.world.simMinutes);
  byId("dayLabel").textContent = "DIA " + clock.day;
  byId("timeLabel").textContent = clock.time;
  byId("clockStatus").textContent = state.world.clock.running ? "Em andamento" : "Pausado";
  byId("clockToggle").textContent = state.world.clock.running ? "Pausar" : "Continuar";
}

function render() {
  if (!state.world) return;
  byId("worldTitle").textContent = state.world.name;
  renderClock();
  renderScene();
  renderCityMap();
  renderCityPlace();
  renderNeighborhoods();
  renderCharacter();
  renderTimeline();
  activateTab(state.activeTab);
}

async function openGame(world) {
  state.world = world;
  state.world.mapBuildings ||= [];
  state.world.clock.running = false;
  state.selectedId = getBaby(world).id;
  state.lastTickAt = 0;
  startScreen.hidden = true;
  gameScreen.hidden = false;
  await persist();
  render();
}

async function createNewWorld() {
  const existing = await loadWorld();
  if (existing && !window.confirm("Criar outro mundo substituirá o único salvamento local atual. Deseja continuar?")) return;
  const name = byId("worldName").value.trim() || "Meu primeiro mundo";
  const world = createWorld(name);
  await openGame(world);
  state.world.clock.running = true;
  state.lastTickAt = Date.now();
  await persist();
  render();
  notify("Seu mundo foi criado. A simulação está em andamento.");
}

async function continueWorld() {
  const world = await loadWorld();
  if (!world) {
    notify("Nenhum mundo salvo foi encontrado.");
    return;
  }
  await openGame(world);
  notify("Mundo restaurado. A simulação está pausada.");
}

function advanceManual(minutes) {
  state.world = advanceWorld(state.world, minutes);
  state.lastTickAt = Date.now();
  persist();
  render();
  const label = minutes === 60 ? "1 hora" : minutes === 360 ? "6 horas" : "1 dia";
  notify("O mundo avançou " + label + ".");
}

function toggleClock() {
  const running = !state.world.clock.running;
  state.world = setClockRunning(state.world, running);
  state.lastTickAt = running ? Date.now() : 0;
  persist();
  renderClock();
}

function goToStart() {
  state.world.clock.running = false;
  persist();
  state.world = null;
  gameScreen.hidden = true;
  startScreen.hidden = false;
  refreshContinueButton();
}

async function refreshContinueButton() {
  try {
    byId("continueWorld").hidden = !(await hasSavedWorld());
  } catch (error) {
    byId("storageNotice").textContent = error.message;
  }
}

function tick() {
  if (!state.world || !state.world.clock.running || document.hidden) return;
  const now = Date.now();
  if (!state.lastTickAt) state.lastTickAt = now;
  const elapsed = now - state.lastTickAt;
  state.lastTickAt = now;
  const simulatedMinutes = realMillisecondsToSimMinutes(elapsed, state.world.clock.realToSim);
  if (simulatedMinutes > 0) {
    state.world = advanceWorld(state.world, simulatedMinutes);
    advanceCityTravel();
    renderClock();
    if (selectedCharacter().characterKind === "player") renderNeeds(getBaby(state.world));
    if (now - state.lastSaveAt > 5000) {
      state.lastSaveAt = now;
      persist();
    }
  }
}

byId("cityInteriorButton").addEventListener("click", () => { state.cityInteriorOpen = !state.cityInteriorOpen; renderCityPlace(); });
byId("cityTravelButton").addEventListener("click", startCityTravel);
byId("cityFocusButton").addEventListener("click", () => {
  activateTab("cityPanel");
  requestAnimationFrame(() => {
    initializeAtlasMap(CITY.places, state.selectedCityPlaceId, selectCityPlace, state.world?.characters || [], state.world?.mapBuildings || [], addMapBuilding);
    focusAtlasPlace(state.selectedCityPlaceId);
  });
});
document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => activateTab(button.dataset.tab));
});
document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("click", () => runMovement(Number(button.dataset.dx), Number(button.dataset.dy)));
});
document.querySelectorAll(".time-button").forEach((button) => {
  button.addEventListener("click", () => advanceManual(Number(button.dataset.minutes)));
});
byId("createWorld").addEventListener("click", async () => {
  const button = byId("createWorld");
  const notice = byId("storageNotice");
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = "Preparando o mundo…";
  notice.textContent = "Verificando o salvamento e preparando a simulação…";
  try {
    await createNewWorld();
  } catch (error) {
    console.error("ATLAS: não foi possível criar o mundo", error);
    notice.textContent = "Não foi possível criar o mundo: " + (error?.message || "erro inesperado");
    notify(error?.message || "Não foi possível criar o mundo.");
  } finally {
    if (!state.world) {
      button.disabled = false;
      button.textContent = "Criar primeiro mundo";
    }
  }
});
byId("continueWorld").addEventListener("click", () => continueWorld().catch((error) => notify(error.message)));
byId("clockToggle").addEventListener("click", toggleClock);
byId("backToStart").addEventListener("click", goToStart);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.world) {
    state.world.clock.running = false;
    state.lastTickAt = 0;
    persist();
    renderClock();
  }
});
window.addEventListener("pagehide", () => {
  if (state.world) {
    state.world.clock.running = false;
    persist();
  }
});
setInterval(tick, 1000);
refreshContinueButton();
