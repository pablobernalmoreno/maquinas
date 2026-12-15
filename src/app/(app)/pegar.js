"use client";

import { useEffect, useRef, useState } from "react";
import { buscarProducto, leerMensaje, normalizar, reemplazados, revisarRenglon } from "@/lib/mensaje.mjs";

// Abreviaturas que el usuario ya resolvió, guardadas en este dispositivo.
const CLAVE = "maq-abreviaturas";

function leerAbreviaturas() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? {};
  } catch {
    return {};
  }
}

export function PegarMensaje({ personas, productos, onLlenar }) {
  const [persona, setPersona] = useState(personas[0]?.id);
  const [mensaje, setMensaje] = useState("");
  const [renglones, setRenglones] = useState(null);
  const [aviso, setAviso] = useState("");
  const tarjeta = useRef(null);
  const avisoFaltan = useRef(null);
  // Cambia en cada llenado con pendientes para volver a llevar la pantalla al aviso.
  const [faltan, setFaltan] = useState(0);

  useEffect(() => {
    if (!faltan) return;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    avisoFaltan.current?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  }, [faltan]);

  function leer() {
    const abreviaturas = leerAbreviaturas();
    setAviso("");
    setRenglones(
      leerMensaje(mensaje).map((renglon) => {
        const { seguro, candidatos } = buscarProducto(renglon.nombre, productos);
        const recordado = productos.find((p) => p.id === abreviaturas[normalizar(renglon.nombre)])?.id;
        return {
          ...renglon,
          cajas: renglon.cajas ?? "",
          candidatos,
          producto: recordado ?? seguro ?? "",
        };
      }),
    );
  }

  const cambiar = (indice, cambio) =>
    setRenglones(renglones.map((r, i) => (i === indice ? { ...r, ...cambio } : r)));

  // Renglones cuyo producto se repite más abajo: se tachan y no se llenan.
  const fuera = reemplazados(renglones ?? []);

  function llenar() {
    const abreviaturas = leerAbreviaturas();
    const totales = new Map();
    const pendientes = [];
    // Si un producto se repite, solo cuenta el último renglón, aunque esté incompleto.
    for (const [i, r] of renglones.entries()) {
      if (fuera.has(i)) continue;
      const { cajas, faltaCajas, faltaProducto } = revisarRenglon(r);
      if (faltaCajas || faltaProducto) {
        pendientes.push(r);
        continue;
      }
      // En 0 y sin producto no hay nada que llenar: se omite.
      if (!r.producto) continue;
      totales.set(r.producto, cajas);
      if (r.elegido) abreviaturas[normalizar(r.nombre)] = r.producto;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(abreviaturas));
    } catch {
      // Sin almacenamiento solo se pierde la memoria de abreviaturas.
    }
    onLlenar(persona, totales, pendientes.length);
    if (pendientes.length) {
      // Se queda abierta y va al aviso, arriba del primer pendiente; el registro no baja todavía.
      setRenglones(pendientes);
      setFaltan((vez) => vez + 1);
      setAviso(`${totales.size} casillas llenas. Faltan ${pendientes.length} renglones por completar.`);
      return;
    }
    // Todo resuelto: se cierra y el registro muestra el aviso junto a la tabla.
    setRenglones(null);
    setMensaje("");
    setAviso("");
    tarjeta.current.open = false;
  }

  return (
    <details className="tarjeta" ref={tarjeta}>
      <summary>Lectura automática, escribe el mensaje</summary>
      <div className="columna">
        <label className="barra">
          Empleado
          <select value={persona} onChange={(e) => setPersona(Number(e.target.value))}>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>
        <textarea
          rows={6}
          aria-label="Mensaje"
          placeholder={"2 coca 400\ndoritos 3\nmedia caja de mamut"}
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
        />
        <button type="button" onClick={leer} disabled={!mensaje.trim()}>Leer</button>

        {aviso && <p role="status" className="scroll-mt-20" ref={avisoFaltan}>{aviso}</p>}
        {renglones?.map((r, i) => {
          const reemplazado = fuera.has(i);
          // Un renglón reemplazado no se llena, así que no se marca lo que le falta.
          const { faltaCajas, faltaProducto } = reemplazado ? {} : revisarRenglon(r);
          return (
            <div className={reemplazado ? "renglon reemplazado" : "renglon"} key={i}>
              {reemplazado ? (
                <span>
                  <s>{r.original}</s> <small className="nota">reemplazado por un renglón de abajo</small>
                </span>
              ) : (
                <span>{r.original}</span>
              )}
              <input
                className={faltaCajas ? "cantidad dudoso" : "cantidad"}
                aria-invalid={faltaCajas}
                inputMode="decimal"
                aria-label={`Cajas de ${r.original}`}
                value={r.cajas}
                onChange={(e) => cambiar(i, { cajas: e.target.value })}
              />
              <select
                aria-label={`Producto de ${r.original}`}
                className={faltaProducto ? "dudoso" : undefined}
                aria-invalid={faltaProducto}
                value={r.producto}
                onChange={(e) => cambiar(i, { producto: Number(e.target.value) || "", elegido: true })}
              >
                <option value="">— Elige o se omite —</option>
                {[...new Set([r.producto, ...r.candidatos, ...productos.map((p) => p.id)])]
                  .filter(Boolean)
                  .map((id) => <option key={id} value={id}>{productos.find((p) => p.id === id).nombre}</option>)}
              </select>
            </div>
          );
        })}
        {renglones && <button type="button" onClick={llenar}>Llenar casillas</button>}
      </div>
    </details>
  );
}
