"use client";

import { useRef, useState } from "react";
import { guardarPersona } from "../actions";
import { useFormulario } from "../usar-formulario";

export function FormularioPersona({ persona }) {
  const { estado, pendiente, onSubmit, enviarDatos } = useFormulario(guardarPersona);
  const dialogo = useRef(null);
  const pendienteDeConfirmar = useRef(null);
  const [nombre, setNombre] = useState("");

  function alEnviar(evento) {
    const datos = new FormData(evento.currentTarget);
    // Solo se pide confirmación al pasar de activa a inactiva.
    if (persona?.activo && datos.get("activo") !== "on") {
      evento.preventDefault();
      pendienteDeConfirmar.current = datos;
      setNombre(String(datos.get("nombre") ?? "").trim() || persona.nombre);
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
      {persona && <input type="hidden" name="id" value={persona.id} />}
      <label>
        Nombre
        <input name="nombre" defaultValue={persona?.nombre} />
      </label>
      {persona && (
        <label className="barra">
          <input type="checkbox" name="activo" defaultChecked={persona.activo} /> Activo
        </label>
      )}
      <div className="barra">
        <button disabled={pendiente}>{pendiente ? "Guardando…" : persona ? "Guardar" : "Crear"}</button>
        {estado.error && <span className="error" role="alert">{estado.error}</span>}
        {estado.ok && !pendiente && <span role="status">{estado.ok}</span>}
      </div>
      {persona?.activo && (
        <dialog ref={dialogo} className="modal" aria-labelledby={`desactivar-${persona.id}`} onClose={alCerrar}>
          <h2 id={`desactivar-${persona.id}`}>¿Desactivar a {nombre}?</h2>
          <p>
            Dejará de aparecer en el registro del día y en la lectura de mensajes. Sus entregas se conservan y puedes
            reactivarlo cuando quieras.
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
