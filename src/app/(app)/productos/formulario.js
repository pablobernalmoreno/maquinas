"use client";

import { useRef, useState } from "react";
import { fechaBorrado } from "@/lib/borrado.mjs";
import { guardarProducto } from "../actions";
import { useFormulario } from "../usar-formulario";

const CAMPOS = [
  ["precio_venta", "Precio de venta (unidad)"],
  ["costo_unitario", "Costo unitario"],
  ["unidades_por_caja", "Unidades por caja"],
];

export function FormularioProducto({ producto }) {
  const { estado, pendiente, onSubmit, enviarDatos } = useFormulario(guardarProducto);
  const dialogo = useRef(null);
  const pendienteDeConfirmar = useRef(null);
  const [confirmacion, setConfirmacion] = useState(null);

  function alEnviar(evento) {
    const datos = new FormData(evento.currentTarget);
    // Solo se pide confirmación al pasar de activo a inactivo.
    if (producto?.activo && datos.get("activo") !== "on") {
      evento.preventDefault();
      pendienteDeConfirmar.current = datos;
      setConfirmacion({ nombre: String(datos.get("nombre") ?? "").trim() || producto.nombre, fecha: fechaBorrado() });
      dialogo.current.showModal();
      return;
    }
    onSubmit(evento);
  }

  function confirmar() {
    const datos = pendienteDeConfirmar.current;
    pendienteDeConfirmar.current = null;
    dialogo.current.close();
    enviarDatos(datos);
  }

  // Cerrar sin confirmar (Cancelar o Esc) deja la casilla como está guardada.
  function alCerrar(evento) {
    if (pendienteDeConfirmar.current) evento.currentTarget.closest("form").elements.activo.checked = true;
    pendienteDeConfirmar.current = null;
  }

  return (
    <form onSubmit={alEnviar} className="columna" noValidate>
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
      {producto?.activo && (
        <dialog
          ref={dialogo}
          className="modal"
          aria-labelledby={`desactivar-${producto.id}`}
          onClose={alCerrar}
        >
          <h2 id={`desactivar-${producto.id}`}>¿Desactivar {confirmacion?.nombre}?</h2>
          <p>
            Si sigue inactivo 30 días, se borrará a partir del <strong>{confirmacion?.fecha}</strong>. Su historial de
            entregas se conserva. Si lo reactivas antes, no se borra.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="secundario" onClick={() => dialogo.current.close()} autoFocus>
              Cancelar
            </button>
            <button type="button" onClick={confirmar}>
              Desactivar
            </button>
          </div>
        </dialog>
      )}
    </form>
  );
}
