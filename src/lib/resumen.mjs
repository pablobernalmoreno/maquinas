const MEDIDAS = ["unidades", "venta", "costo", "ganancia"];

function vacio(nombre) {
  return { nombre, cajas: 0, unidades: 0, venta: 0, costo: 0, ganancia: 0, faltan: new Set() };
}

function sumar(total, fila) {
  total.cajas += Number(fila.cajas);
  for (const medida of MEDIDAS) {
    // Un dato faltante no se suma como cero: el total queda marcado.
    if (fila[medida] === null) total.faltan.add(medida);
    else total[medida] += Number(fila[medida]);
  }
}

/**
 * Agrupa filas de maq_entregas_detalle por persona, por producto y en total.
 * Por persona salen las activas y las inactivas con filas en el periodo; el total incluye a todas.
 */
export function resumir(filas, personas, productos) {
  const conFilas = new Set(filas.map((f) => f.persona_id));
  const porPersona = new Map(
    personas.filter((p) => p.activo || conFilas.has(p.id)).map((p) => [p.id, vacio(p.nombre)]),
  );
  const nombres = new Map(productos.map((p) => [p.id, p.nombre]));
  const porProducto = new Map();
  const total = vacio("Total");
  const incompletos = new Set();

  for (const fila of filas) {
    const nombre = nombres.get(fila.producto_id);
    if (!porProducto.has(fila.producto_id)) porProducto.set(fila.producto_id, vacio(nombre));
    for (const grupo of [porPersona.get(fila.persona_id), porProducto.get(fila.producto_id), total]) {
      sumar(grupo, fila);
    }
    if (MEDIDAS.some((m) => fila[m] === null)) incompletos.add(nombre);
  }

  return {
    total,
    personas: [...porPersona.values()],
    productos: [...porProducto.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    incompletos: [...incompletos].sort((a, b) => a.localeCompare(b, "es")),
  };
}
