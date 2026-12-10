// Genera data/importacion.sql a partir de la hoja "Inventario" del Excel.
// Uso: node scripts/importar-excel.mjs [data/Diciembre.xlsx] [meses=2026-10,2026-11,2026-12]
import { readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const archivo = process.argv[2] ?? "data/Diciembre.xlsx";
const meses = (process.argv[3] ?? "2026-10,2026-11,2026-12").split(",");
// Columnas (número) donde empieza y termina cada bloque de mes.
const BLOQUES = [["G", "AX"], ["AY", "CN"], ["CO", "CX"]];

if (meses.length !== BLOQUES.length || !meses.every((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m))) {
  throw new Error(`Se esperan ${BLOQUES.length} meses con formato AAAA-MM`);
}

function leerZip(buffer) {
  const fin = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let pos = buffer.readUInt32LE(fin + 16);
  const archivos = new Map();
  for (let i = 0; i < buffer.readUInt16LE(fin + 10); i++) {
    const metodo = buffer.readUInt16LE(pos + 10);
    const tamano = buffer.readUInt32LE(pos + 20);
    const [nombre, extra, comentario] = [28, 30, 32].map((o) => buffer.readUInt16LE(pos + o));
    const local = buffer.readUInt32LE(pos + 42);
    const ruta = buffer.toString("utf8", pos + 46, pos + 46 + nombre);
    const inicio = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const datos = buffer.subarray(inicio, inicio + tamano);
    archivos.set(ruta, () => (metodo === 8 ? inflateRawSync(datos) : datos).toString("utf8"));
    pos += 46 + nombre + extra + comentario;
  }
  return (ruta) => {
    const leer = archivos.get(ruta);
    if (!leer) throw new Error(`Falta ${ruta} en el Excel`);
    return leer();
  };
}

const decodificar = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const texto = (xml) => decodificar([...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));
const atributo = (xml, nombre) => new RegExp(`\\b${nombre}="([^"]*)"`).exec(xml)?.[1];
const columna = (letras) => [...letras].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);

function leerHoja(zip, nombreHoja) {
  const compartidos = [...zip("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => texto(m[1]));
  const hoja = [...zip("xl/workbook.xml").matchAll(/<sheet\s[^>]*>/g)].find((m) => atributo(m[0], "name") === nombreHoja);
  if (!hoja) throw new Error(`No existe la hoja ${nombreHoja}`);
  const relacion = [...zip("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\s[^>]*>/g)].find(
    (m) => atributo(m[0], "Id") === atributo(hoja[0], "r:id"),
  );
  const xml = zip("xl/" + atributo(relacion[0], "Target").replace(/^\/?(xl\/)?/, ""));
  const celdas = new Map();
  for (const [, atributos, cuerpo = ""] of xml.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const tipo = atributo(atributos, "t");
    let valor = /<v>([\s\S]*?)<\/v>/.exec(cuerpo)?.[1];
    if (tipo === "s" && valor !== undefined) valor = compartidos[Number(valor)];
    else if (tipo === "inlineStr") valor = texto(cuerpo);
    else if (valor !== undefined) valor = decodificar(valor);
    if (valor !== undefined) celdas.set(atributo(atributos, "r"), valor);
  }
  return celdas;
}

const celdas = leerHoja(leerZip(readFileSync(archivo)), "Inventario");
const letras = (n) => (n > 26 ? letras(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + ((n - 1) % 26));
const positivo = (v, decimales = 2) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Number(n.toFixed(decimales)) : null;
};

// Cada par de columnas J/V corresponde a un día.
const columnas = [];
BLOQUES.forEach(([desde, hasta], bloque) => {
  for (let c = columna(desde); c <= columna(hasta); c += 2) {
    const dia = parseInt(celdas.get(`${letras(c)}2`), 10); // "7 y 8" cuenta como 7
    const fecha = `${meses[bloque]}-${String(dia).padStart(2, "0")}`;
    if (!dia || Number.isNaN(Date.parse(fecha))) throw new Error(`Día inválido en ${letras(c)}2`);
    for (const [col, esperado, persona] of [[c, "J", "Jarol"], [c + 1, "V", "Victor"]]) {
      if (celdas.get(`${letras(col)}3`)?.trim() !== esperado) throw new Error(`Se esperaba ${esperado} en ${letras(col)}3`);
      columnas.push({ letra: letras(col), fecha, persona });
    }
  }
});

const productos = [];
const entregas = [];
const totales = {};
const filas = [...celdas.keys()].filter((k) => /^F\d+$/.test(k)).map((k) => Number(k.slice(1)));
for (const fila of filas.filter((f) => f >= 4).sort((a, b) => a - b)) {
  const nombre = celdas.get(`F${fila}`).trim();
  if (!nombre) continue;
  if (productos.some((p) => p.nombre === nombre)) throw new Error(`Producto repetido: ${nombre}`);
  const unidades = positivo(celdas.get(`E${fila}`), 0);
  productos.push({ nombre, precio: positivo(celdas.get(`C${fila}`)), costo: positivo(celdas.get(`D${fila}`)), unidades });
  for (const { letra, fecha, persona } of columnas) {
    const crudo = celdas.get(`${letra}${fila}`);
    if (crudo === undefined || crudo.trim() === "" || Number(crudo) === 0) continue;
    const cajas = positivo(crudo);
    if (cajas === null) throw new Error(`Cantidad inválida en ${letra}${fila}: ${crudo}`);
    if (entregas.some((e) => e.fecha === fecha && e.persona === persona && e.nombre === nombre)) {
      throw new Error(`Cantidad duplicada: ${fecha} ${persona} ${nombre}`);
    }
    entregas.push({ fecha, persona, nombre, cajas });
    const clave = `${fecha.slice(0, 7)} ${persona}`;
    totales[clave] = (totales[clave] ?? 0) + cajas;
  }
}

const sql = (v) => (v === null ? "null" : typeof v === "number" ? String(v) : `'${v.replaceAll("'", "''")}'`);
const salida = `begin;

insert into public.maq_productos (nombre, precio_venta, costo_unitario, unidades_por_caja) values
${productos.map((p) => `  (${[p.nombre, p.precio, p.costo, p.unidades].map(sql).join(", ")})`).join(",\n")}
on conflict (nombre) where borrado_en is null do nothing;

insert into public.maq_entregas (fecha, persona_id, producto_id, cajas)
select v.fecha::date, pe.id, pr.id, v.cajas
from (values
${entregas.map((e) => `  (${[e.fecha, e.persona, e.nombre, e.cajas].map(sql).join(", ")})`).join(",\n")}
) as v (fecha, persona, producto, cajas)
join public.maq_personas pe on pe.nombre = v.persona
join public.maq_productos pr on pr.nombre = v.producto and pr.borrado_en is null
on conflict (fecha, persona_id, producto_id) do nothing;

commit;

-- Verificación: debe coincidir con los totales que imprime el script.
select to_char(e.fecha, 'YYYY-MM') as mes, p.nombre, sum(e.cajas) as cajas, count(*) as registros
from public.maq_entregas e join public.maq_personas p on p.id = e.persona_id
group by 1, 2 order by 1, 2;
`;
writeFileSync("data/importacion.sql", salida);
console.log(`Productos: ${productos.length}\nRegistros: ${entregas.length}\nCajas por mes y persona:`);
for (const clave of Object.keys(totales).sort()) console.log(`  ${clave}: ${totales[clave]}`);
