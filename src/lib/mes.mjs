// Cuadrícula mensual, sin dependencias para poder probarla con node --test.

export function esMes(texto) {
  return typeof texto === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(texto);
}

export function diasDelMes(mes) {
  const [anio, numero] = mes.split("-").map(Number);
  const total = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  return Array.from({ length: total }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`);
}

/** Cajas por celda (fecha-persona-producto) y totales por producto-persona y por fecha-persona. */
export function cuadricula(entregas) {
  const celdas = new Map();
  const porProducto = new Map();
  const porDia = new Map();
  const sumar = (mapa, clave, cajas) => mapa.set(clave, (mapa.get(clave) ?? 0) + cajas);
  for (const e of entregas) {
    const cajas = Number(e.cajas);
    celdas.set(`${e.fecha}-${e.persona_id}-${e.producto_id}`, cajas);
    sumar(porProducto, `${e.producto_id}-${e.persona_id}`, cajas);
    sumar(porDia, `${e.fecha}-${e.persona_id}`, cajas);
  }
  return { celdas, porProducto, porDia };
}
