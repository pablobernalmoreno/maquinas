import Link from "next/link";
import { Suspense } from "react";
import { cuadricula, diasDelMes, esMes } from "@/lib/mes.mjs";
import { exigirSesion } from "@/lib/supabase/server";
import { hoyColombia } from "@/lib/valores.mjs";
import { SinAcceso } from "../sin-acceso";

const numero = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });
const ver = (cajas) => (cajas === undefined ? "" : numero.format(cajas));

// La API devuelve como máximo 1000 filas por consulta.
async function leerEntregas(supabase, desde, hasta) {
  const filas = [];
  for (;;) {
    const { data, error } = await supabase
      .from("maq_entregas")
      .select("fecha, persona_id, producto_id, cajas")
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .order("id")
      .range(filas.length, filas.length + 999);
    if (error) throw new Error(error.message);
    if (data.length === 0) return filas;
    filas.push(...data);
  }
}

// El título sale enseguida; la sesión y los datos llegan dentro del Suspense.
export default function Mes({ searchParams }) {
  return (
    <>
      <h1>Mes completo</h1>
      <Suspense fallback={<p>Cargando…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Contenido({ searchParams }) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return <SinAcceso />;

  const pedido = (await searchParams).mes;
  const mes = esMes(pedido) ? pedido : hoyColombia().slice(0, 7);
  const dias = diasDelMes(mes);

  const [entregas, personas, productos] = await Promise.all([
    leerEntregas(supabase, dias[0], dias.at(-1)),
    supabase.from("maq_personas").select("id, nombre, activo").order("nombre"),
    supabase.from("maq_productos").select("id, nombre, activo").order("nombre"),
  ]);
  const error = personas.error ?? productos.error;
  if (error) throw new Error(error.message);

  const { celdas, porProducto, porDia } = cuadricula(entregas);
  const conCantidad = new Set(entregas.map((e) => e.producto_id));
  const visibles = productos.data.filter((p) => p.activo || conCantidad.has(p.id));
  // Una persona inactiva solo aparece en los meses en que tiene cajas.
  const conCajas = new Set(entregas.map((e) => e.persona_id));
  const gente = personas.data.filter((p) => p.activo || conCajas.has(p.id));
  const totalPersona = (id) => dias.reduce((suma, dia) => suma + (porDia.get(`${dia}-${id}`) ?? 0), 0);

  return (
    <>
      <form className="barra" action="/mes">
        <input type="month" name="mes" aria-label="Mes" defaultValue={mes} key={mes} required />
        <button className="secundario">Ver mes</button>
      </form>
      <p>Cajas entregadas. Toca un día para editarlo.</p>
      <div className="cuadricula">
        <table>
          <thead>
            <tr>
              <th rowSpan={2}>Producto</th>
              {dias.map((dia) => (
                <th key={dia} colSpan={gente.length} className="dia">
                  <Link href={`/?fecha=${dia}`} prefetch={false}>{Number(dia.slice(8))}</Link>
                </th>
              ))}
              <th colSpan={gente.length} className="dia">Total</th>
            </tr>
            <tr>
              {[...dias, "total"].flatMap((dia) =>
                gente.map((persona) => (
                  <th key={`${dia}-${persona.id}`}>{persona.nombre}</th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {visibles.map((producto) => (
              <tr key={producto.id}>
                <th scope="row">{producto.nombre}</th>
                {dias.flatMap((dia) =>
                  gente.map((persona) => (
                    <td key={`${dia}-${persona.id}`}>{ver(celdas.get(`${dia}-${persona.id}-${producto.id}`))}</td>
                  )),
                )}
                {gente.map((persona) => (
                  <td key={persona.id}><strong>{ver(porProducto.get(`${producto.id}-${persona.id}`))}</strong></td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              {dias.flatMap((dia) =>
                gente.map((persona) => (
                  <td key={`${dia}-${persona.id}`}>{ver(porDia.get(`${dia}-${persona.id}`))}</td>
                )),
              )}
              {gente.map((persona) => (
                <td key={persona.id}><strong>{ver(totalPersona(persona.id))}</strong></td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
