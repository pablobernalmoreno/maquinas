"use client";

import { useEffect, useState } from "react";
import { anunciosPendientes, CLAVE_VISTOS, leerVistos, recortarVistos, SEGUNDOS_ANUNCIO } from "@/lib/borrado.mjs";

/** Anuncia, uno tras otro, los productos borrados por inactividad que este navegador aún no vio. */
export function AnuncioBorrados({ borrados }) {
  const [cola, setCola] = useState([]);
  const actual = cola[0];
  // Depender del contenido y no del objeto: un nuevo render del servidor no debe cortar el anuncio en curso.
  const datos = JSON.stringify(borrados);

  // localStorage solo existe en el navegador: se lee después de montar.
  useEffect(() => {
    const lista = JSON.parse(datos);
    const vistos = leerVistos(localStorage.getItem(CLAVE_VISTOS));
    localStorage.setItem(CLAVE_VISTOS, JSON.stringify(recortarVistos(vistos, lista)));
    const pendientes = anunciosPendientes(lista, vistos);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage no existe al renderizar en el servidor.
    setCola((c) => [...c, ...pendientes.filter((p) => !c.some((q) => q.id === p.id))]);
  }, [datos]);

  // Se marca como visto al mostrarlo, para que recargar no lo repita.
  useEffect(() => {
    if (!actual) return;
    const vistos = leerVistos(localStorage.getItem(CLAVE_VISTOS));
    localStorage.setItem(CLAVE_VISTOS, JSON.stringify([...new Set([...vistos, actual.id])]));
    const temporizador = setTimeout(() => setCola((c) => c.slice(1)), SEGUNDOS_ANUNCIO * 1000);
    return () => clearTimeout(temporizador);
  }, [actual]);

  if (!actual) return null;
  return (
    <div className="anuncio" role="status">
      <div className="flex items-center gap-3 p-4">
        <p className="flex-1">El producto <strong>{actual.nombre}</strong> fue borrado por inactivo.</p>
        <button
          type="button"
          className="secundario px-2 py-1"
          aria-label="Cerrar anuncio"
          onClick={() => setCola((c) => c.slice(1))}
        >
          ✕
        </button>
      </div>
      {/* La clave reinicia la animación con cada anuncio. */}
      <div key={actual.id} className="anuncio-barra" style={{ "--duracion": `${SEGUNDOS_ANUNCIO}s` }} />
    </div>
  );
}
