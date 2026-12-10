import test from "node:test";
import assert from "node:assert/strict";
import { CITY, cityTileAt, getCityPlace } from "../src/city.js";

test("Vale do Sol possui bairros e serviços essenciais de uma cidade", () => {
  assert.equal(CITY.name, "Vale do Sol");
  assert.ok(CITY.neighborhoods.length >= 5);
  const names = CITY.places.map((place) => place.name);
  ["Prefeitura Municipal","Hospital Municipal","Escola Municipal","Igreja Matriz","Posto de Gasolina","Supermercado","Parque das Araucárias","Ponte Central","Rio do Vale","Rua das Famílias","Residencial das Flores","Agência dos Correios","Terminal de Ônibus","Praça Central"].forEach((name) => {
    assert.ok(names.includes(name), "local ausente: " + name);
  });
});

test("todos os pontos da cidade ficam dentro do mapa e têm interiores", () => {
  assert.ok(CITY.places.length >= 18);
  for (const place of CITY.places) {
    assert.ok(place.x >= 0 && place.x < CITY.width, place.name + " fora do mapa no eixo X");
    assert.ok(place.y >= 0 && place.y < CITY.height, place.name + " fora do mapa no eixo Y");
    assert.ok(Array.isArray(place.rooms) && place.rooms.length >= 3, place.name + " sem ambientes internos");
  }
});

test("rio e ponte aparecem como terrenos distintos e locais são consultáveis", () => {
  assert.equal(cityTileAt(1, 7), "river");
  assert.equal(cityTileAt(4, 7), "bridge");
  assert.equal(getCityPlace("hospital").name, "Hospital Municipal");
  assert.equal(getCityPlace("nao-existe"), null);
});
