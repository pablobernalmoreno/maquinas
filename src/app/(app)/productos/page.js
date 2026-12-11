import { Suspense } from "react";
import { exigirSesion } from "@/lib/supabase/server";
import { estaIncompleto } from "@/lib/valores.mjs";
import { SinAcceso } from "../sin-acceso";
import { FormularioProducto } from "./formulario";

// El título sale enseguida; la sesión y los datos llegan dentro del Suspense.
export default function Productos() {
  return (
    <>
      <h1>Productos</h1>
      <Suspense fallback={<p>Cargando…</p>}>
        <Contenido />
      </Suspense>
    </>
  );
}

async function Contenido() {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return <SinAcceso />;

  const { data, error } = await supabase
    .from("maq_productos")
    .select("id, nombre, precio_venta, costo_unitario, unidades_por_caja, activo")
    .is("borrado_en", null)
    .order("nombre");
  if (error) throw new Error(error.message);

  return (
    <>
      <p>{data.length} productos, {data.filter(estaIncompleto).length} con datos incompletos.</p>
      <details className="tarjeta">
        <summary>Nuevo producto</summary>
        {/* La clave vacía el formulario después de crear. */}
        <FormularioProducto key={data.length} />
      </details>
      {data.map((producto) => (
        <details key={producto.id} className="tarjeta">
          <summary>
            {producto.nombre}
            {estaIncompleto(producto) && <span className="marca">Incompleto</span>}
            {!producto.activo && <span className="marca">Inactivo</span>}
          </summary>
          <FormularioProducto producto={producto} />
        </details>
      ))}
    </>
  );
}
