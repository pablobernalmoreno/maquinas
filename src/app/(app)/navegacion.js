"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  ["/", "Registro"],
  ["/mes", "Mes"],
  ["/productos", "Productos"],
  ["/personas", "Empleados"],
  ["/resumen", "Resumen"],
];

export function Navegacion() {
  const ruta = usePathname();
  return (
    <div className="flex gap-1 overflow-x-auto">
      {ENLACES.map(([destino, texto]) => (
        <Link
          key={destino}
          href={destino}
          aria-current={ruta === destino ? "page" : undefined}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-tenue transition hover:bg-suave hover:text-texto aria-[current=page]:bg-acento/10 aria-[current=page]:text-acento"
        >
          {texto}
        </Link>
      ))}
    </div>
  );
}
