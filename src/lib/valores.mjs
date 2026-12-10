// Validación y fechas, sin dependencias para poder probarlas con node --test.

/** "" -> null; acepta coma decimal; máximo 2 decimales. Lanza si es inválido. */
export function leerNumero(texto, { entero = false } = {}) {
  const limpio = String(texto ?? "").trim().replace(",", ".");
  if (limpio === "") return null;
  const patron = entero ? /^\d{1,6}$/ : /^(\d{1,6}(\.\d{0,2})?|\.\d{1,2})$/;
  if (!patron.test(limpio)) throw new Error(`"${texto}" no es un número válido`);
  return Number(limpio);
}

export function hoyColombia(ahora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(ahora);
}

export function esFecha(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

export function estaIncompleto(producto) {
  return [producto.precio_venta, producto.costo_unitario, producto.unidades_por_caja].some((v) => v === null);
}
