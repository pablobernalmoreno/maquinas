import { test } from "node:test";
import assert from "node:assert/strict";
import { esFecha, estaIncompleto, hoyColombia, leerNumero } from "../src/lib/valores.mjs";
import { resumir } from "../src/lib/resumen.mjs";

test("cantidades", () => {
  assert.equal(leerNumero(""), null);
  assert.equal(leerNumero("0,5"), 0.5);
  assert.equal(leerNumero(" 5 "), 5);
  for (const malo of ["-1", "abc", "1.234", "1e3"]) assert.throws(() => leerNumero(malo));
  assert.throws(() => leerNumero("1.5", { entero: true }));
});

test("fechas en hora de Colombia", () => {
  assert.equal(hoyColombia(new Date("2026-12-10T03:00:00Z")), "2026-12-09");
  assert.ok(esFecha("2026-12-09"));
  assert.ok(!esFecha("2026-02-30"));
  assert.ok(!esFecha("ayer"));
});

test("producto incompleto", () => {
  assert.ok(estaIncompleto({ precio_venta: 1, costo_unitario: null, unidades_por_caja: 1 }));
});

const personas = [{ id: 1, nombre: "Jarol", activo: true }, { id: 2, nombre: "Victor", activo: true }];
const productos = [{ id: 1, nombre: "Coca-cola" }, { id: 2, nombre: "Cheetos" }];

test("resumen: totales", () => {
  const filas = [{ persona_id: 1, producto_id: 1, cajas: 5, unidades: 60, venta: 252000, costo: 120000, ganancia: 132000 }];
  const r = resumir(filas, personas, productos);
  assert.equal(r.total.venta, 252000);
  assert.equal(r.personas[0].ganancia, 132000);
  assert.equal(r.personas[1].cajas, 0);
  assert.deepEqual(r.incompletos, []);
});

test("resumen: dato faltante marca el total", () => {
  const filas = [{ persona_id: 2, producto_id: 2, cajas: 1, unidades: 6, venta: 21000, costo: null, ganancia: null }];
  const r = resumir(filas, personas, productos);
  assert.deepEqual(r.incompletos, ["Cheetos"]);
  assert.ok(r.total.faltan.has("ganancia"));
  assert.ok(!r.total.faltan.has("venta"));
});

test("resumen: sin registros", () => {
  assert.equal(resumir([], personas, productos).total.venta, 0);
});

test("resumen: persona inactiva", () => {
  const conVictorInactivo = [personas[0], { ...personas[1], activo: false }];
  const fila = { producto_id: 1, cajas: 2, unidades: 24, venta: 1000, costo: 500, ganancia: 500 };
  // Sin cajas en el periodo no aparece; Jarol, activo y sin cajas, sí.
  const sinCajas = resumir([{ ...fila, persona_id: 1 }], conVictorInactivo, productos);
  assert.deepEqual(sinCajas.personas.map((p) => p.nombre), ["Jarol"]);
  assert.deepEqual(resumir([], conVictorInactivo, productos).personas.map((p) => [p.nombre, p.cajas]), [["Jarol", 0]]);
  // Con cajas aparece, y el total las cuenta.
  const conCajas = resumir([{ ...fila, persona_id: 2 }], conVictorInactivo, productos);
  assert.deepEqual(conCajas.personas.map((p) => [p.nombre, p.cajas]), [["Jarol", 0], ["Victor", 2]]);
  assert.equal(conCajas.total.cajas, 2);
});
