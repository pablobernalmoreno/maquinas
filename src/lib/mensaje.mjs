// Lee un mensaje de WhatsApp con cajas por producto. Sin dependencias externas para probarlo con node --test.

import { leerNumero } from "./valores.mjs";

const IGNORADAS = new Set(["de", "del", "la", "el", "caja", "cj", "cja", "ml", "x", "y"]);

export function normalizar(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function palabras(texto) {
  return normalizar(texto)
    .split(" ")
    .map((p) => (p.length > 3 ? p.replace(/s$/, "") : p))
    .filter((p) => p && !IGNORADAS.has(p));
}

const CANTIDAD = String.raw`(\d+\s+y\s+medi[ao]|\d+\s+1\/2|1\/2|medi[ao]|un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\d{1,3}(?:[.,]\d{1,2})?)`;
const LETRAS = ["un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"];
const CAJAS = String.raw`(?:cajas?|cjs?|cja)`;
const AL_INICIO = new RegExp(String.raw`^${CANTIDAD}(?:\s*${CAJAS}\b\.?|(?=\s*x\s)\s*x|(?=\s))\s*(?:de\s+)?(.+)$`, "i");
const AL_FINAL = new RegExp(String.raw`^(.+?)(?:\s*[:=\-–]\s*|\s+x\s*|\s+)${CANTIDAD}(?:\s*${CAJAS})?$`, "i");

// Cantidad en cifras dentro de una línea. De 100 en adelante es un tamaño ("coca 400") y no cuenta.
const EN_CIFRAS = new RegExp(
  String.raw`(?<=^|[\s:=\-–]|(?:^|\s)x)(?:\d{1,2}\s+y\s+medi[ao]\b|\d{1,2}\s+1\/2|1\/2|\d{1,2}(?:[.,]\d{1,2})?)(?:\s*${CAJAS}\b\.?)?(?=[\s,]|$)`,
  "gi",
);

// "1chocobarras" es "1 chocobarras": se separa un número de 1 o 2 cifras pegado a una palabra,
// salvo que la palabra sea una unidad ("2L", "1.5lt"), que es parte del nombre.
const PEGADA = /(?<![\p{L}\d.,])(\d{1,2})(?=\p{L})(?!(?:ml|l|lt|lts|g|gr|grs|kg|oz|cc)(?!\p{L}))/giu;
const separarPegada = (linea) => linea.replace(PEGADA, "$1 ");

const limpiar = (renglon) => renglon.replace(/^[\s*•·>,/\-–]+|[\s*_.]+$/g, "");

/** Separa "maduros 2 verdes 3" o "2 maduros 3 verdes" en un texto por producto. */
function separarProductos(linea) {
  const cantidades = [...linea.matchAll(EN_CIFRAS)];
  if (cantidades.length < 2) return [linea];
  // Si empieza con una cantidad, cada producto va después de la suya; si no, va antes.
  const cortes = AL_INICIO.test(linea)
    ? cantidades.map((c) => c.index).filter((i) => i > 0)
    : cantidades.map((c) => c.index + c[0].length);
  const partes = [0, ...cortes].map((desde, i) => limpiar(linea.slice(desde, cortes[i]))).filter(Boolean);
  // Si alguna parte queda sin nombre, la línea no sigue ese orden: no se separa.
  return partes.every((p) => /\p{L}{2}/u.test(p.replace(EN_CIFRAS, ""))) ? partes : [linea];
}

function valor(texto) {
  const t = texto.toLowerCase().replace(/\s+/g, " ");
  if (t === "1/2" || /^medi[ao]$/.test(t)) return 0.5;
  const mitad = /^(\d+) (?:y medi[ao]|1\/2)$/.exec(t);
  if (mitad) return Number(mitad[1]) + 0.5;
  const letra = LETRAS.indexOf(t.replace(/^un[ao]$/, "un"));
  return letra >= 0 ? letra + 1 : Number(t.replace(",", "."));
}

/** Separa el mensaje en renglones { original, nombre, cajas }. cajas es null si no se entiende. */
export function leerMensaje(mensaje) {
  return String(mensaje)
    .split(/\r?\n/)
    // Primero se quitan los encabezados que WhatsApp añade al copiar o exportar: llevan comas.
    .map((linea) =>
      linea
        .replace(/^\s*\[[^\]]*\d:\d\d[^\]]*\]\s*[^:]*:\s*/, "")
        .replace(/^\s*\d{1,2}\/\d{1,2}\/\d{2,4},? [^-]*- [^:]*:\s*/, ""),
    )
    .map(separarPegada)
    .flatMap((linea) => linea.split(/;|,\s+(?=\d)/))
    .map(limpiar)
    .filter(Boolean)
    .flatMap(separarProductos)
    .map((original) => {
      let m = AL_INICIO.exec(original);
      if (m) return { original, nombre: m[2].trim(), cajas: valor(m[1]) };
      m = AL_FINAL.exec(original);
      // Un número final de 100 o más es un tamaño ("coca 400"), no una cantidad.
      if (m && valor(m[2]) < 100) return { original, nombre: m[1].trim(), cajas: valor(m[2]) };
      return { original, nombre: original, cajas: null };
    });
}

/**
 * Revisa un renglón: cajas es el número (null si falta o no es válido);
 * faltaCajas y faltaProducto dicen qué completar.
 * 0 es válido ("no se sacó nada"), así que un renglón en 0 no necesita producto.
 */
export function revisarRenglon({ cajas: texto, producto }) {
  let cajas = null;
  try {
    cajas = leerNumero(texto);
  } catch {
    // No es un número válido: se pide igual que si estuviera vacío.
  }
  return { cajas, faltaCajas: cajas === null, faltaProducto: !producto && cajas !== 0 };
}

/**
 * Índices de los renglones cuyo producto se repite más abajo: solo cuenta el último ("cascada").
 * Un renglón sin producto no reemplaza ni es reemplazado.
 */
export function reemplazados(renglones) {
  const vistos = new Set();
  const indices = new Set();
  for (let i = renglones.length - 1; i >= 0; i--) {
    const { producto } = renglones[i];
    if (!producto) continue;
    if (vistos.has(producto)) indices.add(i);
    else vistos.add(producto);
  }
  return indices;
}

// Distancia de edición de máximo 1 (una letra de más, de menos o cambiada).
function casiIgual(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const salto = (n, m) => a.slice(i + n) === b.slice(i + m);
  return salto(1, 1) || salto(1, 0) || salto(0, 1);
}

function coincide(buscada, palabra) {
  if (buscada === palabra) return 3;
  if (/^\d+$/.test(buscada)) return 0;
  if (buscada.length >= 3 && palabra.startsWith(buscada)) return 2;
  return buscada.length >= 5 && casiIgual(buscada, palabra) ? 1 : 0;
}

/**
 * Busca el producto de un nombre escrito a mano.
 * seguro es el id solo cuando no hay duda; candidatos son las opciones, mejores primero.
 */
export function buscarProducto(nombre, productos) {
  const exacto = productos.find((p) => normalizar(p.nombre) === normalizar(nombre));
  const buscadas = palabras(nombre);
  // "P. arequipe": la inicial con punto vale por una palabra que empiece así, si otra palabra también coincide.
  const iniciales = new Set([...nombre.matchAll(/(?<!\S)(\p{L})\./gu)].map((m) => normalizar(m[1])));
  const puntuados = productos
    .map((p) => {
      const propias = palabras(p.nombre);
      // "cocacola" también debe encontrar "Coca-cola".
      const unidas = propias.slice(1).map((s, i) => propias[i] + s);
      const puntos = buscadas.map((b) => Math.max(0, ...[...propias, ...unidas].map((s) => coincide(b, s))));
      if (puntos.some(Boolean)) {
        buscadas.forEach((b, i) => {
          if (!puntos[i] && iniciales.has(b) && propias.some((s) => s.startsWith(b))) puntos[i] = 1;
        });
      }
      return {
        id: p.id,
        halladas: puntos.filter(Boolean).length,
        puntos: puntos.reduce((a, b) => a + b, 0),
        sobran: propias.length,
      };
    })
    .filter((r) => r.halladas > 0)
    .sort((a, b) => b.halladas - a.halladas || b.puntos - a.puntos || a.sobran - b.sobran);

  if (exacto) return { seguro: exacto.id, candidatos: [exacto.id] };
  const completos = puntuados.filter((r) => r.halladas === buscadas.length);
  return {
    seguro: completos.length === 1 ? completos[0].id : null,
    candidatos: (completos.length ? completos : puntuados).slice(0, 8).map((r) => r.id),
  };
}
