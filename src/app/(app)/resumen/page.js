import { Suspense } from "react";
import { exigirSesion } from "@/lib/supabase/server";
import { resumir } from "@/lib/resumen.mjs";
import { esFecha, hoyColombia } from "@/lib/valores.mjs";
import { FormularioProducto } from "../productos/formulario";
import { SinAcceso } from "../sin-acceso";

const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

// La API devuelve como máximo 1000 filas por consulta.
async function leerEntregas(supabase, desde, hasta) {
  const filas = [];
  for (;;) {
    const { data, error } = await supabase
      .from("maq_entregas_detalle")
      .select("persona_id, producto_id, cajas, unidades, venta, costo, ganancia")
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .order("id")
      .range(filas.length, filas.length + 999);
    if (error) throw new Error(error.message);
    if (data.length === 0) return filas;
    filas.push(...data);
  }
}

const faltantes = (p) =>
  [
    p.precio_venta === null && "precio",
    p.costo_unitario === null && "costo",
    p.unidades_por_caja === null && "unidades por caja",
  ]
    .filter(Boolean)
    .join(", ");

function Tabla({ titulo, grupos }) {
  const celda = (grupo, medida, formato) => (
    <td className="numero">
      {formato.format(grupo[medida])}
      {grupo.faltan.has(medida) && <abbr title="Total incompleto: faltan datos de algún producto"> *</abbr>}
    </td>
  );
  return (
    <section>
      <h2>{titulo}</h2>
      <div className="desplazable">
        <table>
          <thead>
            <tr>
              <th>Nombre</th><th>Cajas</th><th>Unidades</th><th>Venta esperada</th><th>Costo</th><th>Ganancia</th>
            </tr>
          </thead>
          <tbody>
            {grupos.map((grupo) => (
              <tr key={grupo.nombre}>
                <td>{grupo.nombre}</td>
                <td className="numero">{numero.format(grupo.cajas)}</td>
                {celda(grupo, "unidades", numero)}
                {celda(grupo, "venta", pesos)}
                {celda(grupo, "costo", pesos)}
                {celda(grupo, "ganancia", pesos)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// El título sale enseguida; la sesión y los datos llegan dentro del Suspense.
export default function Resumen({ searchParams }) {
  return (
    <>
      <h1>Resumen</h1>
      <Suspense fallback={<p>Cargando…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Contenido({ searchParams }) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return <SinAcceso />;

  const parametros = await searchParams;
  const hoy = hoyColombia();
  const desde = esFecha(parametros.desde) ? parametros.desde : `${hoy.slice(0, 7)}-01`;
  const hasta = esFecha(parametros.hasta) ? parametros.hasta : hoy;

  const [filas, personas, productos] = await Promise.all([
    leerEntregas(supabase, desde, hasta),
    supabase.from("maq_personas").select("id, nombre, activo").order("nombre"),
    supabase.from("maq_productos").select("id, nombre, precio_venta, costo_unitario, unidades_por_caja, activo"),
  ]);
  const error = personas.error ?? productos.error;
  if (error) throw new Error(error.message);
  const resumen = resumir(filas, personas.data, productos.data);

  return (
    <>
      <form className="barra" action="/resumen" key={`${desde}-${hasta}`}>
        <label>Desde <input type="date" name="desde" defaultValue={desde} required /></label>
        <label>Hasta <input type="date" name="hasta" defaultValue={hasta} required /></label>
        <button className="secundario">Ver</button>
      </form>
      {resumen.incompletos.length > 0 && (
        <section className="columna">
          <p className="error">
            Los totales con * están incompletos. Faltan datos de {resumen.incompletos.length} productos;
            complétalos aquí:
          </p>
          {productos.data
            .filter((p) => resumen.incompletos.includes(p.nombre))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
            .map((producto) => (
              <details key={producto.id} className="tarjeta">
                <summary>
                  {producto.nombre} <span className="marca">Falta {faltantes(producto)}</span>
                </summary>
                <FormularioProducto producto={producto} />
              </details>
            ))}
        </section>
      )}
      <Tabla titulo="Por empleado" grupos={[...resumen.personas, resumen.total]} />
      <Tabla titulo="Por producto" grupos={resumen.productos} />
    </>
  );
}
