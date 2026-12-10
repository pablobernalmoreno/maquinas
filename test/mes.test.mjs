import assert from "node:assert/strict";
import test from "node:test";
import { cuadricula, diasDelMes, esMes } from "../src/lib/mes.mjs";

test("días de cada mes", () => {
  assert.equal(diasDelMes("2026-12").length, 31);
  assert.equal(diasDelMes("2028-02").at(-1), "2028-02-29");
  assert.equal(esMes("2026-13"), false);
});

test("celdas y totales", () => {
  const { celdas, porProducto, porDia } = cuadricula([
    { fecha: "2026-12-01", persona_id: 1, producto_id: 7, cajas: "2.50" },
    { fecha: "2026-12-02", persona_id: 1, producto_id: 7, cajas: 1 },
  ]);
  assert.equal(celdas.get("2026-12-01-1-7"), 2.5);
  assert.equal(porProducto.get("7-1"), 3.5);
  assert.equal(porDia.get("2026-12-02-1"), 1);
});
