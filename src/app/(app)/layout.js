import { Suspense } from "react";
import { salir } from "../login/actions";
import { Navegacion } from "./navegacion";

export default function AppLayout({ children }) {
  return (
    <>
      <nav className="sticky top-0 z-30 border-b border-borde bg-panel/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-2">
          <Navegacion />
          <form action={salir}>
            <button className="secundario px-3 py-1.5 text-sm">Salir</button>
          </form>
        </div>
      </nav>
      <main>
        <Suspense fallback={<p>Cargando…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
