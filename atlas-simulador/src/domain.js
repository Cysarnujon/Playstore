export const NEEDS = Object.freeze({
  hunger: { label: "Fome", hourlyRate: 3 },
  thirst: { label: "Sede", hourlyRate: 4 },
  sleep: { label: "Sono", hourlyRate: 2 },
  hygiene: { label: "Higiene", hourlyRate: 1.5 }
});

export const CARE_ACTIONS = Object.freeze({
  feed: { label: "🍲 Alimentar", duration: 20, effect: { hunger: 35, calm: 3 }, need: "hunger" },
  water: { label: "💧 Oferecer água", duration: 5, effect: { thirst: 40, calm: 2 }, need: "thirst" },
  bath: { label: "🛁 Dar banho", duration: 15, effect: { hygiene: 45, calm: 3 }, need: "hygiene" },
  sleep: { label: "🌙 Colocar para dormir", duration: 60, effect: { sleep: 48 }, need: "sleep" },
  comfort: { label: "🤍 Confortar", duration: 10, effect: { calm: 25 } }
});

const clamp = (value) => Math.max(0, Math.min(100, value));
const clone = (value) => structuredClone(value);
const makeId = () => {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") return globalThis.crypto.randomUUID();
  return "atlas-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
};

export function createWorld(name = "Meu primeiro mundo", idFactory = makeId, now = Date.now()) {
  const worldId = idFactory();
  const homeId = idFactory();
  const babyId = idFactory();
  const caregiverId = idFactory();
  const baby = {
    id: babyId, worldId, displayName: "Lia", characterKind: "player", lifeStage: "bebê",
    currentLocationId: homeId, position: { x: 3, y: 2 }, status: "acordada",
    needs: { hunger: 78, thirst: 82, sleep: 72, hygiene: 86 }, calm: 78
  };
  const caregiver = {
    id: caregiverId, worldId, displayName: "Alex", characterKind: "npc", lifeStage: "adulto",
    currentLocationId: homeId, position: { x: 5, y: 2 }, status: "disponível", available: true, energy: 70
  };
  return {
    schemaVersion: 1, id: worldId, name: String(name || "Meu primeiro mundo").slice(0, 40),
    createdAt: now, savedAt: now, simMinutes: 0,
    clock: { running: true, realToSim: 10 },
    resources: { foodServings: 0 },
    location: { id: homeId, worldId, name: "Casa", width: 8, height: 6, type: "home", cleanliness: 80, decorations: [
      { id: idFactory(), name: "Cozinha", icon: "🍽️", x: 6, y: 1 },
      { id: idFactory(), name: "Berço", icon: "🛏️", x: 1, y: 1 },
      { id: idFactory(), name: "Banheiro", icon: "🛁", x: 1, y: 4 },
      { id: idFactory(), name: "Sala", icon: "🛋️", x: 6, y: 4 }
    ] },
    characters: [baby, caregiver],
    mapBuildings: [],
    careRelationships: [{ id: idFactory(), worldId, caregiverId, dependentId: babyId, careType: "primary" }],
    events: [{
      id: idFactory(), worldId, type: "world_created", occurredAt: 0,
      actorIds: [], subjectIds: [babyId, caregiverId], summary: "O mundo começou. Lia e Alex estão em casa."
    }],
    processedCommandIds: []
  };
}

export function getBaby(world) {
  return world.characters.find((character) => character.characterKind === "player");
}

export function getCaregiver(world, dependentId) {
  const relation = world.careRelationships.find((item) => item.dependentId === dependentId);
  if (!relation) return null;
  return world.characters.find((character) => character.id === relation.caregiverId) || null;
}

function appendEvent(world, type, summary, actorIds, subjectIds, idFactory) {
  world.events.push({
    id: idFactory(), worldId: world.id, type, occurredAt: world.simMinutes,
    actorIds: actorIds || [], subjectIds: subjectIds || [], summary
  });
}

export function advanceWorld(worldInput, minutes, options = {}) {
  const minutesToAdvance = Number(minutes);
  if (!Number.isFinite(minutesToAdvance) || minutesToAdvance < 0) throw new Error("O tempo precisa ser um número positivo.");
  const world = clone(worldInput);
  if (minutesToAdvance === 0) return world;
  const idFactory = options.idFactory || makeId;
  const baby = getBaby(world);
  const previous = baby ? { ...baby.needs } : null;
  world.simMinutes = Math.round((world.simMinutes + minutesToAdvance) * 1000) / 1000;
  if (baby) {
    for (const [need, config] of Object.entries(NEEDS)) {
      baby.needs[need] = clamp(baby.needs[need] - config.hourlyRate * minutesToAdvance / 60);
      if (previous[need] > 15 && baby.needs[need] <= 15) {
        appendEvent(world, "need_critical", config.label + " de Lia chegou a um nível crítico.", [], [baby.id], idFactory);
      }
    }
    baby.calm = clamp(baby.calm - minutesToAdvance / 180);
  }
  runCaregiverRoutine(world, idFactory);
  return world;
}

function isBlocked(world, x, y, exceptId = null) {
  const decorations = world.location.decorations || [];
  if (decorations.some((item) => item.x === x && item.y === y)) return true;
  return world.characters.some((item) => item.id !== exceptId && item.currentLocationId === world.location.id && item.position.x === x && item.position.y === y);
}

function adjacentCells(position) {
  return [
    { x: position.x + 1, y: position.y }, { x: position.x - 1, y: position.y },
    { x: position.x, y: position.y + 1 }, { x: position.x, y: position.y - 1 }
  ];
}

function nextStepToward(world, character, target) {
  const width = world.location.width;
  const height = world.location.height;
  const queue = [{ x: character.position.x, y: character.position.y, first: null }];
  const visited = new Set([character.position.x + "," + character.position.y]);
  const goals = new Set(adjacentCells(target.position)
    .filter((cell) => cell.x >= 0 && cell.x < width && cell.y >= 0 && cell.y < height)
    .filter((cell) => !isBlocked(world, cell.x, cell.y, character.id))
    .map((cell) => cell.x + "," + cell.y));
  while (queue.length) {
    const current = queue.shift();
    if (goals.has(current.x + "," + current.y)) return current.first;
    for (const cell of adjacentCells(current)) {
      const key = cell.x + "," + cell.y;
      if (cell.x < 0 || cell.x >= width || cell.y < 0 || cell.y >= height || visited.has(key) || isBlocked(world, cell.x, cell.y, character.id)) continue;
      visited.add(key);
      queue.push({ ...cell, first: current.first || cell });
    }
  }
  return null;
}

function runCaregiverRoutine(world, idFactory) {
  const baby = getBaby(world);
  if (!baby) return;
  const caregiver = getCaregiver(world, baby.id);
  if (!caregiver || caregiver.available !== true || caregiver.activity) return;
  const urgent = Object.entries(baby.needs).sort((a, b) => a[1] - b[1])[0];
  if (!urgent || urgent[1] > 30) return;
  if (Number.isFinite(caregiver.lastAutonomousCareAt) && world.simMinutes - caregiver.lastAutonomousCareAt < 30) return;
  const distance = Math.abs(caregiver.position.x - baby.position.x) + Math.abs(caregiver.position.y - baby.position.y);
  if (distance > 1) {
    const step = nextStepToward(world, caregiver, baby);
    if (step) {
      caregiver.position = { x: step.x, y: step.y };
      caregiver.status = "indo cuidar de " + baby.displayName;
      appendEvent(world, "character_moved", caregiver.displayName + " está se aproximando de " + baby.displayName + ".", [caregiver.id], [baby.id], idFactory);
    }
    return;
  }
  const effects = { hunger: 24, thirst: 28, sleep: 18, hygiene: 20 };
  baby.needs[urgent[0]] = clamp(baby.needs[urgent[0]] + effects[urgent[0]]);
  baby.calm = clamp(baby.calm + 3);
  caregiver.lastAutonomousCareAt = world.simMinutes;
  caregiver.status = "cuidou de " + baby.displayName;
  appendEvent(world, "npc_care", caregiver.displayName + " percebeu " + NEEDS[urgent[0]].label.toLowerCase() + " baixa e cuidou de " + baby.displayName + ".", [caregiver.id], [baby.id], idFactory);
}

export function moveCharacter(worldInput, characterId, dx, dy, commandId, options = {}) {
  if (!commandId) throw new Error("A movimentação precisa de um identificador único.");
  const world = clone(worldInput);
  if (world.processedCommandIds.includes(commandId)) return { world, duplicate: true };
  const character = world.characters.find((item) => item.id === characterId);
  if (!character) throw new Error("Personagem não encontrado.");
  if (character.activity) throw new Error("O personagem está ocupado em outra atividade.");
  const offsetX = Number(dx);
  const offsetY = Number(dy);
  if (Math.abs(offsetX) + Math.abs(offsetY) !== 1) throw new Error("Escolha apenas uma direção por vez.");
  const x = character.position.x + offsetX;
  const y = character.position.y + offsetY;
  if (x < 0 || x >= world.location.width || y < 0 || y >= world.location.height) throw new Error("Não é possível sair dos limites do mapa.");
  if (isBlocked(world, x, y, character.id)) throw new Error("Esse espaço está ocupado ou bloqueado.");
  character.position = { x, y };
  character.status = "explorando a casa";
  world.processedCommandIds.push(commandId);
  appendEvent(world, "character_moved", character.displayName + " caminhou para outra parte da casa.", [character.id], [character.id], options.idFactory || makeId);
  return { world, duplicate: false };
}

export const ACTIVITIES = Object.freeze({
  rest: { label: "🛋️ Descansar", duration: 30 },
  prepare_food: { label: "🍲 Preparar alimento", duration: 20 },
  tidy: { label: "🧹 Arrumar a casa", duration: 25 },
  play: { label: "🧸 Brincar com Lia", duration: 15 }
});

export function getActivityOptions(world, characterId) {
  const character = world.characters.find((item) => item.id === characterId);
  if (!character || character.characterKind !== "npc") return [];
  const baby = getBaby(world);
  const distance = baby ? Math.abs(character.position.x - baby.position.x) + Math.abs(character.position.y - baby.position.y) : Infinity;
  return Object.entries(ACTIVITIES).map(([id, activity]) => ({
    id, label: activity.label, duration: activity.duration,
    enabled: !character.activity && (id !== "play" || distance <= 1)
  }));
}

export function performActivity(worldInput, characterId, activityId, commandId, options = {}) {
  if (!commandId) throw new Error("A atividade precisa de um identificador único.");
  const world = clone(worldInput);
  if (world.processedCommandIds.includes(commandId)) return { world, duplicate: true };
  const character = world.characters.find((item) => item.id === characterId);
  const activity = ACTIVITIES[activityId];
  if (!character || character.characterKind !== "npc" || !activity) throw new Error("Atividade não disponível para este personagem.");
  if (character.activity) throw new Error("O personagem já está ocupado.");
  const baby = getBaby(world);
  if (activityId === "play" && (!baby || Math.abs(character.position.x - baby.position.x) + Math.abs(character.position.y - baby.position.y) > 1)) {
    throw new Error("Alex precisa estar ao lado de Lia para brincar.");
  }
  const advanced = advanceWorld(world, activity.duration, { idFactory: options.idFactory });
  const actor = advanced.characters.find((item) => item.id === characterId);
  if (activityId === "play" && baby) {
    const target = advanced.characters.find((item) => item.id === baby.id);
    target.calm = clamp(target.calm + 10);
  }
  if (activityId === "rest") actor.energy = clamp((actor.energy ?? 70) + 25);
  if (activityId === "prepare_food") {
    advanced.resources ||= { foodServings: 0 };
    advanced.resources.foodServings = (advanced.resources.foodServings || 0) + 1;
  }
  if (activityId === "tidy") advanced.location.cleanliness = clamp((advanced.location.cleanliness ?? 80) + 15);
  actor.status = activityId === "rest" ? "descansou" : activityId === "play" ? "brincou com Lia" : activityId === "tidy" ? "arrumou a casa" : "preparou alimento";
  advanced.processedCommandIds.push(commandId);
  appendEvent(advanced, "activity_completed", actor.displayName + " " + actor.status + ".", [actor.id], activityId === "play" && baby ? [baby.id] : [actor.id], options.idFactory || makeId);
  return { world: advanced, duplicate: false };
}

export function realMillisecondsToSimMinutes(milliseconds, rate = 10) {
  return Math.max(0, Number(milliseconds) || 0) / 60000 * rate;
}

export function setClockRunning(worldInput, running) {
  const world = clone(worldInput);
  world.clock.running = Boolean(running);
  return world;
}

export function getCareOptions(world, dependentId) {
  const dependent = world.characters.find((item) => item.id === dependentId);
  const caregiver = getCaregiver(world, dependentId);
  if (!dependent || !caregiver) return [];
  return Object.entries(CARE_ACTIONS).map(([id, action]) => {
    const current = action.need ? dependent.needs[action.need] : dependent.calm;
    const allowed = caregiver.available === true && current < 96;
    return { id, label: action.label, duration: action.duration, enabled: allowed };
  });
}

export function performCare(worldInput, actionId, commandId, options = {}) {
  if (!commandId) throw new Error("A ação precisa de um identificador único.");
  const world = clone(worldInput);
  if (world.processedCommandIds.includes(commandId)) return { world, duplicate: true };
  const action = CARE_ACTIONS[actionId];
  if (!action) throw new Error("Ação de cuidado desconhecida.");
  const baby = world.characters.find((item) => item.id === options.dependentId);
  const caregiver = getCaregiver(world, options.dependentId);
  if (!baby || !caregiver || caregiver.id !== options.caregiverId) throw new Error("A relação de cuidado não é válida.");
  if (baby.currentLocationId !== caregiver.currentLocationId) throw new Error("O responsável precisa estar no mesmo local.");
  if (caregiver.available !== true) throw new Error("O responsável não está disponível.");
  if (action.need && baby.needs[action.need] >= 96) throw new Error("Essa necessidade já está suficientemente atendida.");
  if (!action.need && baby.calm >= 96) throw new Error("Lia já está tranquila.");
  let updated = advanceWorld(world, action.duration, { idFactory: options.idFactory });
  const target = updated.characters.find((item) => item.id === baby.id);
  for (const [key, amount] of Object.entries(action.effect)) {
    if (key === "calm") target.calm = clamp(target.calm + amount);
    else target.needs[key] = clamp(target.needs[key] + amount);
  }
  updated.processedCommandIds.push(commandId);
  appendEvent(updated, "care_completed", action.label.replace(/^[^ ]+ /, "") + " — " + target.displayName + " recebeu cuidado.", [caregiver.id], [target.id], options.idFactory || makeId);
  return { world: updated, duplicate: false };
}

export function formatWorldClock(simMinutes) {
  const absolute = 480 + Math.floor(simMinutes);
  const day = Math.floor(absolute / 1440) + 1;
  const minuteOfDay = absolute % 1440;
  const hours = String(Math.floor(minuteOfDay / 60)).padStart(2, "0");
  const minutes = String(minuteOfDay % 60).padStart(2, "0");
  return { day, time: hours + ":" + minutes };
}
