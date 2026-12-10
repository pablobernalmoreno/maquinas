"use server";

import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

export async function entrar(_estado, formData) {
  const correo = String(formData.get("correo") ?? "").trim();
  const clave = String(formData.get("clave") ?? "");
  const supabase = await crearCliente();
  const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave });
  if (error) {
    const credenciales = error.code === "invalid_credentials";
    return { error: credenciales ? "Correo o contraseña incorrectos." : "No se pudo iniciar sesión. Inténtalo de nuevo.", correo };
  }
  redirect("/");
}

export async function salir() {
  const supabase = await crearCliente();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
