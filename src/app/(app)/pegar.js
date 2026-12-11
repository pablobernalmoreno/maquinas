"use client";

import { useEffect, useRef, useState } from "react";
import { buscarProducto, leerMensaje, normalizar } from "@/lib/mensaje.mjs";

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
  const primerRenglon = useRef(null);
  // Cambia en cada llenado con pendientes para volver a bajar al primero.
  const [faltan, setFaltan] = useState(0);

  useEffect(() => {
    if (!faltan) return;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    primerRenglon.current?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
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

  function llenar() {
    const abreviaturas = leerAbreviaturas();
    const totales = new Map();
    const pendientes = [];
    for (const r of renglones) {
      const cajas = Number(String(r.cajas).replace(",", "."));
      if (!r.producto || !(cajas > 0)) {
        pendientes.push(r);
        continue;
      }
      totales.set(r.producto, (totales.get(r.producto) ?? 0) + cajas);
      if (r.elegido) abreviaturas[normalizar(r.nombre)] = r.producto;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(abreviaturas));
    } catch {
      // Sin almacenamiento solo se pierde la memoria de abreviaturas.
    }
    onLlenar(persona, totales, pendientes.length);
    if (pendientes.length) {
      // Se queda abierta y baja al primer pendiente; el registro no baja todavía.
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
          Persona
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

        {renglones?.map((r, i) => (
          <div className="renglon scroll-mt-20" key={i} ref={i === 0 ? primerRenglon : undefined}>
            <span>{r.original}</span>
            <input
              className="cantidad"
              inputMode="decimal"
              aria-label={`Cajas de ${r.original}`}
              value={r.cajas}
              onChange={(e) => cambiar(i, { cajas: e.target.value })}
            />
            <select
              aria-label={`Producto de ${r.original}`}
              className={r.producto ? undefined : "dudoso"}
              value={r.producto}
              onChange={(e) => cambiar(i, { producto: Number(e.target.value) || "", elegido: true })}
            >
              <option value="">— Elige o se omite —</option>
              {[...new Set([r.producto, ...r.candidatos, ...productos.map((p) => p.id)])]
                .filter(Boolean)
                .map((id) => <option key={id} value={id}>{productos.find((p) => p.id === id).nombre}</option>)}
            </select>
          </div>
        ))}
        {renglones && <button type="button" onClick={llenar}>Llenar casillas</button>}
        {aviso && <p role="status">{aviso}</p>}
      </div>
    </details>
  );
}
