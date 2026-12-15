import { Suspense } from "react";
import { exigirSesion } from "@/lib/supabase/server";
import { SinAcceso } from "../sin-acceso";
import { FormularioPersona } from "./formulario";

// El título sale enseguida; la sesión y los datos llegan dentro del Suspense.
export default function Personas() {
  return (
    <>
      <h1>Empleados</h1>
      <Suspense fallback={<p>Cargando…</p>}>
        <Contenido />
      </Suspense>
    </>
  );
}

async function Contenido() {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return <SinAcceso />;

  const { data, error } = await supabase.from("maq_personas").select("id, nombre, activo").order("nombre");
  if (error) throw new Error(error.message);

  return (
    <>
      <p>{data.filter((p) => p.activo).length} activos de {data.length} empleados.</p>
      <details className="tarjeta">
        <summary>Nuevo empleado</summary>
        {/* La clave vacía el formulario después de crear. */}
        <FormularioPersona key={data.length} />
      </details>
      {data.map((persona) => (
        <details key={persona.id} className="tarjeta">
          <summary>
            {persona.nombre}
            {!persona.activo && <span className="marca">Inactivo</span>}
          </summary>
          <FormularioPersona persona={persona} />
        </details>
      ))}
    </>
  );
}
