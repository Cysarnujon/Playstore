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
    currentLocationId: homeId, position: { x: 5, y: 2 }, status: "disponível", available: true
  };
  return {
    schemaVersion: 1, id: worldId, name: String(name || "Meu primeiro mundo").slice(0, 40),
    createdAt: now, savedAt: now, simMinutes: 0,
    clock: { running: true, realToSim: 10 },
    location: { id: homeId, worldId, name: "Casa", width: 8, height: 6, type: "home", decorations: [
      { id: idFactory(), name: "Cozinha", icon: "🍽️", x: 6, y: 1 },
      { id: idFactory(), name: "Berço", icon: "🛏️", x: 1, y: 1 },
      { id: idFactory(), name: "Banheiro", icon: "🛁", x: 1, y: 4 },
      { id: idFactory(), name: "Sala", icon: "🛋️", x: 6, y: 4 }
    ] },
    characters: [baby, caregiver],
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
  return world;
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
