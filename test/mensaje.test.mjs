import assert from "node:assert/strict";
import test from "node:test";
import { buscarProducto, fechasDelMensaje, leerFecha, leerMensaje, reemplazados, revisarRenglon } from "../src/lib/mensaje.mjs";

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

test("varios productos en una misma línea", () => {
  const leer = (texto) => leerMensaje(texto).map((r) => [r.nombre, r.cajas]);
  const linea = "Papas bunga 2 maduros 2 verdes 2 rosquitas 2 coca cola 400 2 Quatro 1";
  const seis = [["Papas bunga", 2], ["maduros", 2], ["verdes", 2], ["rosquitas", 2], ["coca cola 400", 2], ["Quatro", 1]];
  assert.deepEqual(leer(linea), seis);
  assert.equal(leerMensaje(linea)[1].original, "maduros 2");
  assert.deepEqual(
    leer(`Pan hojaldre: 50\nPan agridulce: 50\nRollo: 10\nP. arequipe: 50\nP. guayaba: 50\nTorta gala: 20\n${linea}`),
    [["Pan hojaldre", 50], ["Pan agridulce", 50], ["Rollo", 10], ["P. arequipe", 50], ["P. guayaba", 50], ["Torta gala", 20], ...seis],
  );
  const casos = {
    "2 maduros 2 verdes 3 coca 400 1 quatro": [["maduros", 2], ["verdes", 2], ["coca 400", 3], ["quatro", 1]],
    "tosti 0 mamut 2,5 doritos 3": [["tosti", 0], ["mamut", 2.5], ["doritos", 3]],
    "maduros 2 verdes 2 rosquitas": [["maduros", 2], ["verdes", 2], ["rosquitas", null]],
    "maduros: 2, verdes: 3": [["maduros", 2], ["verdes", 3]],
    "doritos x2 mamut x3": [["doritos", 2], ["mamut", 3]],
    "2 cajas de mamut 3 cajas de doritos": [["mamut", 2], ["doritos", 3]],
    "doritos 2 cajas mamut 3 cajas": [["doritos", 2], ["mamut", 3]],
    "doritos 2 1/2 mamut 3": [["doritos", 2.5], ["mamut", 3]],
    "1 y medio doritos 2 mamut": [["doritos", 1.5], ["mamut", 2]],
    // Un solo producto: igual que siempre.
    "2 coca 400": [["coca 400", 2]],
    "vive 100 x2": [["vive 100", 2]],
    "1 y medio doritos": [["doritos", 1.5]],
  };
  for (const [texto, esperado] of Object.entries(casos)) assert.deepEqual(leer(texto), esperado, texto);
});

test("iniciales con punto", () => {
  const lista = ["Pastel arequipe Jayapan", "Pastel guayaba Jayapan", "Papas Bunga", "Platanos maduros Bunga", "Platanos verdes Bunga", "Rosquitas Bunga"]
    .map((nombre, i) => ({ id: i + 1, nombre }));
  assert.equal(buscarProducto("P. arequipe", lista).seguro, 1);
  assert.equal(buscarProducto("P. guayaba", lista).seguro, 2);
  assert.deepEqual(buscarProducto("P. bunga", lista), { seguro: null, candidatos: [3, 4, 5] });
  assert.equal(buscarProducto("P.", lista).seguro, null);
  assert.equal(buscarProducto("P.", lista.slice(0, 1)).seguro, null);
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

test("productos repetidos: solo cuenta el último", () => {
  const indices = (lista) => [...reemplazados(lista.map((producto) => ({ producto })))].sort();
  // Quatro 1 -> Quatro 2
  assert.deepEqual(indices([7, 3, 7]), [0]);
  // Tres repetidos: solo el último queda fuera.
  assert.deepEqual(indices([7, 7, 2, 7]), [0, 1]);
  // Sin producto no reemplaza ni es reemplazado.
  assert.deepEqual(indices(["", 7, "", 7, ""]), [1]);
  // Productos distintos.
  assert.deepEqual(indices([1, 2, 3]), []);
});

test("cantidad pegada al nombre", () => {
  const leer = (texto) => leerMensaje(texto).map((r) => [r.nombre, r.cajas]);
  assert.deepEqual(leer("rosquitas 2 Chao 1chocobarras 2 jumbo dots 1"), [
    ["rosquitas", 2],
    ["Chao", 1],
    ["chocobarras", 2],
    ["jumbo dots", 1],
  ]);
  assert.deepEqual(leer("2chocobarras 3 doritos"), [
    ["chocobarras", 2],
    ["doritos", 3],
  ]);
  assert.deepEqual(leer("coca cola 2L 3 doritos 2"), [
    ["coca cola 2L", 3],
    ["doritos", 2],
  ]);
  assert.deepEqual(leer("coca 400ml 2"), [["coca 400ml", 2]]);
});

test("fechas en una línea", () => {
  const ref = "2026-12-18";
  const casos = {
    "18-12-2026": "2026-12-18",
    "18/12/26": "2026-12-18",
    "18.12.2026": "2026-12-18",
    "18 dic": "2026-12-18",
    "18 dic.": "2026-12-18",
    "18 de diciembre": "2026-12-18",
    "18 de diciembre de 2026": "2026-12-18",
    "Fecha: 18-12-2026": "2026-12-18",
    "Jueves 18 de Diciembre": "2026-12-18",
    "*18-12-2026*": "2026-12-18",
  };
  for (const [linea, fecha] of Object.entries(casos)) assert.equal(leerFecha(linea, ref), fecha, linea);
  for (const linea of ["18/12", "1/2", "1/2 mamut", "31-02-2026", "18 docenas", "Rollo: 10", "coca 400", "40 dic"]) {
    assert.equal(leerFecha(linea, ref), null, linea);
  }
  // Sin año, el año que deja la fecha más cerca del día abierto.
  assert.equal(leerFecha("31 dic", "2027-01-02"), "2026-12-31");
  assert.equal(leerFecha("2 ene", "2026-12-30"), "2027-01-02");
});

test("las fechas del mensaje no dan renglón", () => {
  const mensaje = "18-12-2026\n\nPan hojaldre: 50\nRollo: 10\n18-12-2026\n\n1/2 mamut\nGaseosa Pool: 9";
  assert.deepEqual(
    leerMensaje(mensaje).map((r) => [r.nombre, r.cajas]),
    [["Pan hojaldre", 50], ["Rollo", 10], ["mamut", 0.5], ["Gaseosa Pool", 9]],
  );
  assert.deepEqual(fechasDelMensaje(mensaje, "2026-12-17"), ["2026-12-18"]);
  assert.deepEqual(fechasDelMensaje("17-12-2026\ndoritos 2\n16-12-2026\n17-12-2026", "2026-12-18"), ["2026-12-17", "2026-12-16"]);
  assert.deepEqual(fechasDelMensaje("doritos 2", "2026-12-18"), []);
  // "18/12" sin año se lee como cualquier otra línea.
  assert.equal(leerMensaje("18/12").length, 1);
});

test("renglón sin parecido en el catálogo", () => {
  assert.deepEqual(revisarRenglon({ cajas: "2", producto: "", sinParecido: true }), {
    cajas: 2,
    faltaCajas: false,
    faltaProducto: false,
  });
  assert.equal(revisarRenglon({ cajas: "2", producto: "", sinParecido: false }).faltaProducto, true);
  assert.deepEqual(revisarRenglon({ cajas: "", producto: "", sinParecido: true }), {
    cajas: null,
    faltaCajas: true,
    faltaProducto: false,
  });
});
