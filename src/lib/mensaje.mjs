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

const MESES = [
  ["ene", "enero"], ["feb", "febrero"], ["mar", "marzo"], ["abr", "abril"], ["may", "mayo"], ["jun", "junio"],
  ["jul", "julio"], ["ago", "agosto"], ["sep", "sept", "set", "septiembre", "setiembre"], ["oct", "octubre"],
  ["nov", "noviembre"], ["dic", "diciembre"],
];
const EN_CIFRAS_FECHA = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{2}|\d{4})$/;
const EN_LETRAS_FECHA = /^(\d{1,2})\s+(?:de\s+)?([a-z]+)\.?(?:,?\s+(?:del?\s+)?(\d{4}))?$/;

const dosCifras = (n) => String(n).padStart(2, "0");
const enUTC = (texto) => Date.parse(`${texto}T00:00:00Z`);

/** "YYYY-MM-DD" si la fecha existe, o null ("31-02-2026"). */
function armarFecha(anio, mes, dia) {
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  if (d.getUTCFullYear() !== anio || d.getUTCMonth() !== mes - 1 || d.getUTCDate() !== dia) return null;
  return `${anio}-${dosCifras(mes)}-${dosCifras(dia)}`;
}

/**
 * Fecha de una línea que es solo una fecha ("18-12-2026", "18/12/26", "jueves 18 de diciembre"), como "YYYY-MM-DD".
 * Sin año en cifras no es fecha: "1/2" es media caja. Con el mes en letras y sin año,
 * se toma el año que deja la fecha más cerca de referencia ("YYYY-MM-DD"; hoy si no se da).
 */
export function leerFecha(linea, referencia) {
  const texto = limpiar(String(linea))
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/^fecha\s*:?\s*/, "")
    .replace(/^(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo),?\s+/, "");

  let m = EN_CIFRAS_FECHA.exec(texto);
  if (m) {
    const anio = Number(m[4].length === 2 ? `20${m[4]}` : m[4]);
    return armarFecha(anio, Number(m[3]), Number(m[1]));
  }
  m = EN_LETRAS_FECHA.exec(texto);
  if (!m) return null;
  const mes = MESES.findIndex((nombres) => nombres.includes(m[2])) + 1;
  if (!mes) return null;
  const dia = Number(m[1]);
  if (m[3]) return armarFecha(Number(m[3]), mes, dia);

  const ref = referencia && !Number.isNaN(enUTC(referencia)) ? enUTC(referencia) : Date.now();
  const anioRef = new Date(ref).getUTCFullYear();
  const posibles = [anioRef - 1, anioRef, anioRef + 1].map((a) => armarFecha(a, mes, dia)).filter(Boolean);
  if (!posibles.length) return null;
  return posibles.reduce((mejor, f) => (Math.abs(enUTC(f) - ref) < Math.abs(enUTC(mejor) - ref) ? f : mejor));
}

/** Líneas del mensaje sin los encabezados que WhatsApp añade al copiar o exportar, con las cantidades pegadas separadas. */
function lineas(mensaje) {
  return String(mensaje)
    .split(/\r?\n/)
    .map((linea) =>
      linea
        .replace(/^\s*\[[^\]]*\d:\d\d[^\]]*\]\s*[^:]*:\s*/, "")
        .replace(/^\s*\d{1,2}\/\d{1,2}\/\d{2,4},? [^-]*- [^:]*:\s*/, ""),
    )
    .map(separarPegada);
}

/** Fechas distintas que trae el mensaje, en orden de aparición, como "YYYY-MM-DD". */
export function fechasDelMensaje(mensaje, referencia) {
  return [...new Set(lineas(mensaje).map((linea) => leerFecha(linea, referencia)).filter(Boolean))];
}

/** Separa el mensaje en renglones { original, nombre, cajas }. cajas es null si no se entiende. Las fechas no dan renglón. */
export function leerMensaje(mensaje) {
  return lineas(mensaje)
    .filter((linea) => !leerFecha(linea))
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
 * Un renglón sinParecido (nada del catálogo se le parece) tampoco: se omite si no se le elige uno.
 */
export function revisarRenglon({ cajas: texto, producto, sinParecido = false }) {
  let cajas = null;
  try {
    cajas = leerNumero(texto);
  } catch {
    // No es un número válido: se pide igual que si estuviera vacío.
  }
  return { cajas, faltaCajas: cajas === null, faltaProducto: !producto && cajas !== 0 && !sinParecido };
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
