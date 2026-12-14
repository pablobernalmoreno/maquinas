import assert from "node:assert/strict";
import test from "node:test";
import { buscarProducto, leerMensaje, revisarRenglon } from "../src/lib/mensaje.mjs";

const productos = [
  "Coca-cola original 400 ml",
  "Coca-cola zero 400 ml",
  "Doritos",
  "Mamut",
  "Vive 100 grande",
].map((nombre, i) => ({ id: i + 1, nombre }));

test("formatos de renglón", () => {
  const leidos = leerMensaje(
    "[9/12/26, 10:30] Jarol: 2 coca zero\ndoritos: 3\n- media caja de mamut\nvive 100 x2\n1 y medio doritos, 2 cajas de mamut\ncoca 400\nbuenos días",
  ).map((r) => [r.nombre, r.cajas]);
  assert.deepEqual(leidos, [
    ["coca zero", 2],
    ["doritos", 3],
    ["mamut", 0.5],
    ["vive 100", 2],
    ["doritos", 1.5],
    ["mamut", 2],
    ["coca 400", null],
    ["buenos días", null],
  ]);
});

test("qué falta en un renglón", () => {
  const revisar = (cajas, producto) => {
    const r = revisarRenglon({ cajas, producto });
    return [r.cajas, r.faltaCajas, r.faltaProducto];
  };
  // 0 es una respuesta válida, con o sin producto.
  assert.deepEqual(revisar(0, 3), [0, false, false]);
  assert.deepEqual(revisar("0", ""), [0, false, false]);
  assert.deepEqual(revisar("2,5", 3), [2.5, false, false]);
  assert.deepEqual(revisar(3, ""), [3, false, true]);
  // Vacío no es 0.
  for (const malo of ["", " ", "-1", "dos"]) assert.deepEqual(revisar(malo, 3), [null, true, false]);
  assert.deepEqual(revisar("", ""), [null, true, true]);
});

test("búsqueda de productos", () => {
  assert.equal(buscarProducto("dorito", productos).seguro, 3);
  assert.equal(buscarProducto("cocacola zero", productos).seguro, 2);
  assert.equal(buscarProducto("mamu", productos).seguro, 4);
  // Con dos opciones posibles no se adivina.
  assert.deepEqual(buscarProducto("coca 400", productos), { seguro: null, candidatos: [1, 2] });
  assert.equal(buscarProducto("buenos días", productos).seguro, null);
});
