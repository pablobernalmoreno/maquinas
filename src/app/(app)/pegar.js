"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  buscarProducto,
  fechasDelMensaje,
  leerMensaje,
  normalizar,
  reemplazados,
  revisarRenglon,
} from "@/lib/mensaje.mjs";

// Abreviaturas que el usuario ya resolvió, guardadas en este dispositivo.
const CLAVE = "maq-abreviaturas";

function leerAbreviaturas() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? {};
  } catch {
    return {};
  }
}

const conComa = (n) => String(n).replace(".", ",");
const comoEnMensaje = (fecha) => fecha.split("-").reverse().join("-");
const lista = (textos) => new Intl.ListFormat("es", { type: "conjunction" }).format(textos);

/** Renglones omitidos al llenar porque nada del catálogo se les parece. */
export function FueraDeCatalogo({ renglones }) {
  if (!renglones?.length) return null;
  return (
    <>
      {" "}
      No están en el catálogo y no se llenaron: {lista(renglones.map((r) => `${r.nombre} (${conComa(r.cajas)})`))}.
      Créalos en <Link href="/productos">Productos</Link>.
    </>
  );
}

export function PegarMensaje({ fecha, personas, productos, onLlenar }) {
  const [persona, setPersona] = useState(personas[0]?.id);
  const [mensaje, setMensaje] = useState("");
  const [renglones, setRenglones] = useState(null);
  const [aviso, setAviso] = useState("");
  const [fueraDeCatalogo, setFueraDeCatalogo] = useState([]);
  // Fechas del mensaje distintas del día abierto en el registro.
  const [otrasFechas, setOtrasFechas] = useState([]);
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
    setFueraDeCatalogo([]);
    setOtrasFechas(fechasDelMensaje(mensaje, fecha).filter((f) => f !== fecha));
    setRenglones(
      leerMensaje(mensaje).map((renglon) => {
        const { seguro, candidatos } = buscarProducto(renglon.nombre, productos);
        const recordado = productos.find((p) => p.id === abreviaturas[normalizar(renglon.nombre)])?.id;
        return {
          ...renglon,
          cajas: renglon.cajas ?? "",
          candidatos,
          // Nada del catálogo se le parece: si no se le elige producto, se omite sin quedar pendiente.
          sinParecido: candidatos.length === 0,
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
    const omitidos = [];
    // Si un producto se repite, solo cuenta el último renglón, aunque esté incompleto.
    for (const [i, r] of renglones.entries()) {
      if (fuera.has(i)) continue;
      const { cajas, faltaCajas, faltaProducto } = revisarRenglon(r);
      if (faltaCajas || faltaProducto) {
        pendientes.push(r);
        continue;
      }
      if (!r.producto) {
        // En 0 no hay nada que llenar; con cajas, no está en el catálogo y se avisa.
        if (cajas > 0) omitidos.push({ nombre: r.nombre, cajas });
        continue;
      }
      totales.set(r.producto, cajas);
      if (r.elegido) abreviaturas[normalizar(r.nombre)] = r.producto;
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(abreviaturas));
    } catch {
      // Sin almacenamiento solo se pierde la memoria de abreviaturas.
    }
    onLlenar(persona, totales, pendientes.length, omitidos);
    if (pendientes.length) {
      // Se queda abierta y va al aviso, arriba del primer pendiente; el registro no baja todavía.
      setRenglones(pendientes);
      setFaltan((vez) => vez + 1);
      setAviso(`${totales.size} casillas llenas. Faltan ${pendientes.length} renglones por completar.`);
      setFueraDeCatalogo(omitidos);
      return;
    }
    // Todo resuelto: se cierra y el registro muestra el aviso junto a la tabla.
    setRenglones(null);
    setMensaje("");
    setAviso("");
    setFueraDeCatalogo([]);
    setOtrasFechas([]);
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

        {otrasFechas.length > 0 && (
          <p role="status">
            El mensaje es del {lista(otrasFechas.map(comoEnMensaje))} y estás llenando el {comoEnMensaje(fecha)}.
          </p>
        )}
        {aviso && (
          <p role="status" className="scroll-mt-20" ref={avisoFaltan}>
            {aviso}
            <FueraDeCatalogo renglones={fueraDeCatalogo} />
          </p>
        )}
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
