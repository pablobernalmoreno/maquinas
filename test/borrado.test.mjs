import { test } from "node:test";
import assert from "node:assert/strict";
import { anunciosPendientes, fechaBorrado, inicioAnuncios, leerVistos, recortarVistos } from "../src/lib/borrado.mjs";

const ahora = new Date("2026-12-10T15:00:00Z");
const borrados = [
  { id: 1, nombre: "Doritos", borrado_en: "2026-12-09T08:00:00Z" },
  { id: 2, nombre: "Chocorramo", borrado_en: "2026-11-01T08:00:00Z" },
  { id: 3, nombre: "Gala", borrado_en: "2026-12-01T08:00:00Z" },
];

test("fecha de borrado: hoy + 30 días en hora de Colombia", () => {
  assert.equal(fechaBorrado(ahora), "9 de enero de 2027");
  // 02:00 UTC del 10 es todavía el 9 en Colombia.
  assert.equal(fechaBorrado(new Date("2026-12-10T02:00:00Z")), "8 de enero de 2027");
});

test("anuncios pendientes", () => {
  assert.deepEqual(anunciosPendientes(borrados, [], ahora).map((p) => p.id), [3, 1]);
  assert.deepEqual(anunciosPendientes(borrados, [3], ahora).map((p) => p.id), [1]);
  assert.deepEqual(anunciosPendientes(borrados, [1, 3], ahora), []);
});

test("inicio de anuncios", () => {
  assert.equal(inicioAnuncios(ahora), "2026-11-10T15:00:00.000Z");
});

test("lista de vistos", () => {
  assert.deepEqual(recortarVistos([1, 1, 9], borrados), [1]);
  assert.deepEqual(leerVistos(null), []);
  assert.deepEqual(leerVistos("roto"), []);
  assert.deepEqual(leerVistos('{"a":1}'), []);
  assert.deepEqual(leerVistos('[1,"x",3]'), [1, 3]);
});
