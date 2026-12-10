"use client";

import { guardarProducto } from "../actions";
import { useFormulario } from "../usar-formulario";

const CAMPOS = [
  ["precio_venta", "Precio de venta (unidad)"],
  ["costo_unitario", "Costo unitario"],
  ["unidades_por_caja", "Unidades por caja"],
];

export function FormularioProducto({ producto }) {
  const { estado, pendiente, onSubmit } = useFormulario(guardarProducto);
  return (
    <form onSubmit={onSubmit} className="columna" noValidate>
      {producto && <input type="hidden" name="id" value={producto.id} />}
      <label>
        Nombre
        <input name="nombre" defaultValue={producto?.nombre} />
      </label>
      {CAMPOS.map(([campo, etiqueta]) => (
        <label key={campo}>
          {etiqueta}
          <input name={campo} inputMode="decimal" defaultValue={producto?.[campo] ?? ""} />
        </label>
      ))}
      {producto && (
        <label className="barra">
          <input type="checkbox" name="activo" defaultChecked={producto.activo} /> Activo
        </label>
      )}
      <div className="barra">
        <button disabled={pendiente}>{pendiente ? "Guardando…" : producto ? "Guardar" : "Crear"}</button>
        {estado.error && <span className="error" role="alert">{estado.error}</span>}
        {estado.ok && !pendiente && <span role="status">{estado.ok}</span>}
      </div>
    </form>
  );
}
