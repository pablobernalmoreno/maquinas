"use client";

import { useRef, useState } from "react";
import { guardarDia } from "./actions";
import { PegarMensaje } from "./pegar";
import { useFormulario } from "./usar-formulario";

export function Registro({ fecha, personas, productos, cantidades }) {
  const { estado, pendiente, onSubmit } = useFormulario(guardarDia);
  const [busqueda, setBusqueda] = useState("");
  const filtro = busqueda.trim().toLocaleLowerCase("es");
  const formulario = useRef(null);

  // Reemplaza la cantidad de las casillas leídas; nada se guarda hasta tocar Guardar.
  function llenar(persona, totales) {
    for (const [producto, cajas] of totales) {
      formulario.current.elements[`c-${persona}-${producto}`].value = cajas;
    }
  }

  return (
    <>
      <PegarMensaje personas={personas} productos={productos} onLlenar={llenar} />
      <input
        type="search"
        placeholder="Buscar producto"
        aria-label="Buscar producto"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <form ref={formulario} onSubmit={onSubmit} noValidate>
        <input type="hidden" name="fecha" value={fecha} />
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              {personas.map((p) => <th key={p.id}>{p.nombre}</th>)}
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto.id} hidden={!producto.nombre.toLocaleLowerCase("es").includes(filtro)}>
                <td>
                  {producto.nombre}
                  <input type="hidden" name={`n-${producto.id}`} value={producto.nombre} />
                </td>
                {personas.map((persona) => (
                  <td key={persona.id}>
                    <input
                      className="cantidad"
                      inputMode="decimal"
                      name={`c-${persona.id}-${producto.id}`}
                      aria-label={`${producto.nombre}, ${persona.nombre}`}
                      defaultValue={cantidades[`${persona.id}-${producto.id}`] ?? ""}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="barra">
          <button disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar"}</button>
          {estado.error && <span className="error" role="alert">{estado.error}</span>}
          {estado.ok && !pendiente && <span role="status">{estado.ok}</span>}
        </div>
      </form>
    </>
  );
}
