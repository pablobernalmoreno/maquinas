import { Suspense } from "react";
import { inicioAnuncios } from "@/lib/borrado.mjs";
import { exigirSesion } from "@/lib/supabase/server";
import { salir } from "../login/actions";
import { AnuncioBorrados } from "./anuncio-borrados";
import { Navegacion } from "./navegacion";

async function Anuncios() {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return null;
  const { data, error } = await supabase
    .from("maq_productos")
    .select("id, nombre, borrado_en")
    .gte("borrado_en", inicioAnuncios());
  // Un anuncio que falla no debe tumbar la página.
  if (error || data.length === 0) return null;
  return <AnuncioBorrados borrados={data} />;
}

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
      <Suspense fallback={null}>
        <Anuncios />
      </Suspense>
    </>
  );
}
