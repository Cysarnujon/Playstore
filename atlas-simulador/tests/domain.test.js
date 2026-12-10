import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceWorld, createWorld, formatWorldClock, getBaby, getCaregiver,
  performCare, realMillisecondsToSimMinutes
} from "../src/domain.js";

function deterministicIds() {
  let counter = 0;
  return () => "id-" + (++counter);
}

test("cria mundo com calendário Dia 1 às 08:00 e IDs distintos", () => {
  const world = createWorld("Teste", deterministicIds(), 1000);
  assert.equal(world.name, "Teste");
  assert.equal(formatWorldClock(world.simMinutes).day, 1);
  assert.equal(formatWorldClock(world.simMinutes).time, "08:00");
  assert.equal(new Set(world.characters.map((item) => item.id)).size, 2);
  assert.equal(world.characters.length, 2);
});

test("necessidades diminuem conforme o tempo simulado sem sair de 0 a 100", () => {
  const world = createWorld("Teste", deterministicIds());
  const baby = getBaby(world);
  const updated = advanceWorld(world, 60);
  const updatedBaby = getBaby(updated);
  assert.equal(updatedBaby.needs.hunger, baby.needs.hunger - 3);
  assert.equal(updatedBaby.needs.thirst, baby.needs.thirst - 4);
  const critical = advanceWorld(updated, 5000);
  Object.values(getBaby(critical).needs).forEach((value) => {
    assert.ok(value >= 0 && value <= 100);
  });
});

test("conversão automática respeita 1 minuto real para 10 minutos simulados", () => {
  assert.equal(realMillisecondsToSimMinutes(60000, 10), 10);
  assert.equal(realMillisecondsToSimMinutes(30000, 10), 5);
});

test("cuidado aplica duração, efeito e um único evento", () => {
  const world = createWorld("Teste", deterministicIds());
  const baby = getBaby(world);
  const caregiver = getCaregiver(world, baby.id);
  const result = performCare(world, "feed", "command-1", {
    dependentId: baby.id, caregiverId: caregiver.id, idFactory: deterministicIds()
  });
  assert.equal(result.duplicate, false);
  assert.equal(result.world.simMinutes, 20);
  assert.ok(getBaby(result.world).needs.hunger > baby.needs.hunger);
  assert.equal(result.world.events.filter((event) => event.type === "care_completed").length, 1);
  const repeated = performCare(result.world, "feed", "command-1", {
    dependentId: baby.id, caregiverId: caregiver.id
  });
  assert.equal(repeated.duplicate, true);
  assert.equal(repeated.world.events.filter((event) => event.type === "care_completed").length, 1);
});

test("cuidado rejeita responsável ou local inválido sem alterar o mundo original", () => {
  const world = createWorld("Teste", deterministicIds());
  const baby = getBaby(world);
  const caregiver = getCaregiver(world, baby.id);
  caregiver.currentLocationId = "outro-local";
  assert.throws(() => performCare(world, "feed", "command-2", {
    dependentId: baby.id, caregiverId: caregiver.id
  }), /mesmo local/);
  assert.equal(world.simMinutes, 0);
});

test("relógio manual atravessa dias corretamente", () => {
  const world = createWorld("Teste", deterministicIds());
  const updated = advanceWorld(world, 16 * 60);
  assert.deepEqual(formatWorldClock(updated.simMinutes), { day: 2, time: "00:00" });
});

test("a mesma ação gera o mesmo resultado independentemente da interface de origem", () => {
  const initial = createWorld("Teste", deterministicIds());
  const baby = getBaby(initial);
  const caregiver = getCaregiver(initial, baby.id);
  const fromCard = performCare(initial, "water", "same-command", {
    dependentId: baby.id, caregiverId: caregiver.id, idFactory: deterministicIds()
  }).world;
  const fromWorld = performCare(initial, "water", "same-command", {
    dependentId: baby.id, caregiverId: caregiver.id, idFactory: deterministicIds()
  }).world;
  assert.equal(fromCard.simMinutes, fromWorld.simMinutes);
  assert.deepEqual(getBaby(fromCard).needs, getBaby(fromWorld).needs);
  assert.equal(fromCard.events.at(-1).summary, fromWorld.events.at(-1).summary);
});

test("cuidador indisponível bloqueia a ação", () => {
  const world = createWorld("Teste", deterministicIds());
  const baby = getBaby(world);
  const caregiver = getCaregiver(world, baby.id);
  caregiver.available = false;
  assert.throws(() => performCare(world, "feed", "blocked-command", {
    dependentId: baby.id, caregiverId: caregiver.id
  }), /não está disponível/);
});

test("o cenário inicial contém pontos residenciais dentro da grade", () => {
  const world = createWorld("Casa", deterministicIds());
  assert.equal(world.location.decorations.length, 4);
  world.location.decorations.forEach((item) => {
    assert.ok(item.x >= 0 && item.x < world.location.width);
    assert.ok(item.y >= 0 && item.y < world.location.height);
  });
});


test("movimentação respeita limites, móveis e ocupação", async () => {
  const { moveCharacter } = await import("../src/domain.js");
  const world = createWorld("Movimento", deterministicIds());
  const baby = getBaby(world);
  const moved = moveCharacter(world, baby.id, 0, 1, "move-1");
  assert.deepEqual(moved.world.characters.find((item) => item.id === baby.id).position, { x: 3, y: 3 });
  assert.throws(() => moveCharacter(world, baby.id, 0, -3, "move-invalid"), /direção por vez/);
  const blockedWorld = structuredClone(world);
  blockedWorld.characters.find((item) => item.id === baby.id).position = { x: 2, y: 1 };
  assert.throws(() => moveCharacter(blockedWorld, baby.id, -1, 0, "move-furniture"), /ocupado ou bloqueado/);
  const edgeWorld = structuredClone(world);
  edgeWorld.characters.find((item) => item.id === baby.id).position = { x: 0, y: 0 };
  assert.throws(() => moveCharacter(edgeWorld, baby.id, -1, 0, "move-out"), /limites do mapa/);
});

test("Alex realiza atividades e brincar aumenta a tranquilidade de Lia", async () => {
  const { performActivity } = await import("../src/domain.js");
  const world = createWorld("Atividades", deterministicIds());
  const baby = getBaby(world);
  const caregiver = world.characters.find((item) => item.characterKind === "npc");
  caregiver.position = { x: 3, y: 1 };
  const before = baby.calm;
  const result = performActivity(world, caregiver.id, "play", "play-1");
  assert.equal(result.world.simMinutes, 15);
  assert.ok(getBaby(result.world).calm > before + 9.8);
  assert.ok(result.world.events.some((event) => event.type === "activity_completed"));
  const cooked = performActivity(world, caregiver.id, "prepare_food", "food-1");
  assert.equal(cooked.world.resources.foodServings, 1);
  const rested = performActivity(world, caregiver.id, "rest", "rest-1");
  assert.equal(rested.world.characters.find((item) => item.id === caregiver.id).energy, 95);
  const tidy = performActivity(world, caregiver.id, "tidy", "tidy-1");
  assert.equal(tidy.world.location.cleanliness, 95);
});

test("responsável NPC se aproxima e cuida automaticamente quando uma necessidade fica crítica", () => {
  const world = createWorld("Rotina", deterministicIds());
  const baby = getBaby(world);
  const caregiver = world.characters.find((item) => item.characterKind === "npc");
  baby.needs.thirst = 20;
  const first = advanceWorld(world, 1, { idFactory: deterministicIds() });
  assert.deepEqual(first.characters.find((item) => item.id === caregiver.id).position, { x: 4, y: 2 });
  const second = advanceWorld(first, 1, { idFactory: deterministicIds() });
  assert.ok(getBaby(second).needs.thirst > getBaby(first).needs.thirst);
  assert.ok(second.events.some((event) => event.type === "npc_care"));
});
