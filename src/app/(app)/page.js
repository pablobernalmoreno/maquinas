import { Suspense } from "react";
import { exigirSesion } from "@/lib/supabase/server";
import { esFecha, hoyColombia } from "@/lib/valores.mjs";
import { Registro } from "./registro";
import { SinAcceso } from "./sin-acceso";

// El título sale enseguida; la sesión y los datos llegan dentro del Suspense.
export default function Pagina({ searchParams }) {
  return (
    <>
      <h1>Registro diario</h1>
      <Suspense fallback={<p>Cargando…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Contenido({ searchParams }) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return <SinAcceso />;

  const pedida = (await searchParams).fecha;
  const fecha = esFecha(pedida) ? pedida : hoyColombia();

  const [personas, productos, entregas] = await Promise.all([
    supabase.from("maq_personas").select("id, nombre, activo").order("nombre"),
    supabase.from("maq_productos").select("id, nombre, activo").order("nombre"),
    supabase.from("maq_entregas").select("persona_id, producto_id, cajas").eq("fecha", fecha),
  ]);
  const error = personas.error ?? productos.error ?? entregas.error;
  if (error) throw new Error(error.message);

  const cantidades = Object.fromEntries(
    entregas.data.map((e) => [`${e.persona_id}-${e.producto_id}`, Number(e.cajas)]),
  );
  const conCantidad = new Set(entregas.data.map((e) => e.producto_id));
  // Una persona inactiva solo aparece en los días en que tiene cajas, para poder corregirlas.
  const conCajas = new Set(entregas.data.map((e) => e.persona_id));

  return (
    <>
      <form className="barra" action="/">
        <input type="date" name="fecha" aria-label="Fecha" defaultValue={fecha} key={fecha} required />
        <button className="secundario">Ver fecha</button>
      </form>
      <p>Cajas entregadas el <strong>{fecha}</strong>.</p>
      <Registro
        key={fecha}
        fecha={fecha}
        personas={personas.data.filter((p) => p.activo || conCajas.has(p.id))}
        productos={productos.data.filter((p) => p.activo || conCantidad.has(p.id))}
        cantidades={cantidades}
      />
    </>
  );
}
