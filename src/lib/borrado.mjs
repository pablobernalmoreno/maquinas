// Borrado de productos inactivos, sin dependencias para poder probarlo con node --test.

export const DIAS_PARA_BORRAR = 30;
export const SEGUNDOS_ANUNCIO = 10;
export const CLAVE_VISTOS = "maq_anuncios_vistos";

const DIA = 24 * 60 * 60 * 1000;

/** Fecha, en hora de Colombia, a partir de la cual se borra un producto desactivado ahora. */
export function fechaBorrado(ahora = new Date()) {
  return new Date(ahora.getTime() + DIAS_PARA_BORRAR * DIA).toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Productos borrados en los últimos 30 días que aún no se anunciaron, del más antiguo al más reciente. */
export function anunciosPendientes(borrados, vistos, ahora = new Date()) {
  const limite = ahora.getTime() - DIAS_PARA_BORRAR * DIA;
  const yaVistos = new Set(vistos);
  return borrados
    .filter((p) => !yaVistos.has(p.id) && new Date(p.borrado_en).getTime() >= limite)
    .sort((a, b) => new Date(a.borrado_en) - new Date(b.borrado_en));
}

/** Lista guardada: solo los ids que aún podrían anunciarse, para que no crezca. */
export function recortarVistos(vistos, borrados) {
  const vigentes = new Set(borrados.map((p) => p.id));
  return [...new Set(vistos)].filter((id) => vigentes.has(id));
}

/** Lee la lista guardada sin fallar si está corrupta. */
export function leerVistos(texto) {
  try {
    const lista = JSON.parse(texto ?? "[]");
    return Array.isArray(lista) ? lista.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}

/** Instante desde el que un borrado todavía se anuncia. */
export function inicioAnuncios(ahora = new Date()) {
  return new Date(ahora.getTime() - DIAS_PARA_BORRAR * DIA).toISOString();
}
