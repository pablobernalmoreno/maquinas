"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { guardarDia } from "./actions";
import { FueraDeCatalogo, PegarMensaje } from "./pegar";
import { useFormulario } from "./usar-formulario";

export function Registro({ fecha, personas, productos, cantidades }) {
  const { estado, pendiente, onSubmit } = useFormulario(guardarDia);
  const [busqueda, setBusqueda] = useState("");
  const filtro = busqueda.trim().toLocaleLowerCase("es");
  const formulario = useRef(null);
  // Aviso del último llenado sin pendientes; `vez` cambia en cada llenado para volver a bajar.
  const [llenado, setLlenado] = useState(null);
  const activas = personas.filter((p) => p.activo);

  // Reemplaza la cantidad de las casillas leídas; nada se guarda hasta tocar Guardar.
  function llenar(persona, totales, pendientes, fueraDeCatalogo) {
    for (const [producto, cajas] of totales) {
      formulario.current.elements[`c-${persona}-${producto}`].value = cajas;
    }
    if (pendientes) return;
    // Sin búsqueda para que ninguna fila llenada quede escondida.
    setBusqueda("");
    setLlenado((anterior) => ({ casillas: totales.size, fueraDeCatalogo, vez: (anterior?.vez ?? 0) + 1 }));
  }

  // Baja a la tabla después de que se muestran las filas y el aviso.
  useEffect(() => {
    if (!llenado) return;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    formulario.current.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  }, [llenado]);

  return (
    <>
      {/* Solo las personas activas reciben cajas desde un mensaje. */}
      {activas.length ? (
        <PegarMensaje fecha={fecha} personas={activas} productos={productos} onLlenar={llenar} />
      ) : (
        <p>
          No hay empleados activos. Agrégalos o reactívalos en <Link href="/personas">Empleados</Link>.
        </p>
      )}
      <input
        type="search"
        placeholder="Buscar producto"
        aria-label="Buscar producto"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <form ref={formulario} onSubmit={onSubmit} noValidate className="scroll-mt-20">
        <input type="hidden" name="fecha" value={fecha} />
        {llenado && (
          <p role="status" className="mb-3">
            {llenado.casillas} casillas llenas. Revísalas y toca Guardar.
            <FueraDeCatalogo renglones={llenado.fueraDeCatalogo} />
          </p>
        )}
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
