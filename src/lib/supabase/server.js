import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function crearCliente() {
  const almacen = await cookies();
  // Supabase lee la hora al cargar la sesión: eso solo puede ocurrir durante una petición.
  await io();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            for (const { name, value, options } of lista) almacen.set(name, value, options);
          } catch {
            // Los Server Components no pueden escribir cookies; lo hace src/proxy.js.
          }
        },
      },
    },
  );
}

/** Para páginas y acciones: exige sesión y dice si la cuenta está autorizada. */
export async function exigirSesion() {
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { data: filas, error } = await supabase.from("maq_usuarios").select("user_id").limit(1);
  if (error) throw new Error(`No se pudo comprobar el acceso: ${error.message}`);
  return { supabase, autorizado: filas.length > 0 };
}
