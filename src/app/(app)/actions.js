"use server";

import { revalidatePath } from "next/cache";
import { exigirSesion } from "@/lib/supabase/server";
import { esFecha, leerNumero } from "@/lib/valores.mjs";

export async function guardarDia(_estado, formData) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return { error: "Tu cuenta no está autorizada." };

  const fecha = formData.get("fecha");
  if (!esFecha(fecha)) return { error: "Fecha inválida." };

  // Se valida todo antes de escribir: un valor malo no cambia nada.
  const nuevos = [];
  for (const [campo, valor] of formData.entries()) {
    const partes = /^c-(\d+)-(\d+)$/.exec(campo);
    if (!partes) continue;
    try {
      nuevos.push({ persona_id: Number(partes[1]), producto_id: Number(partes[2]), cajas: leerNumero(valor) || null });
    } catch (error) {
      return { error: `${formData.get(`n-${partes[2]}`)}: ${error.message}. No se guardó nada.` };
    }
  }

  const { data: actuales, error: errorLectura } = await supabase
    .from("maq_entregas")
    .select("id, persona_id, producto_id, cajas")
    .eq("fecha", fecha);
  if (errorLectura) return { error: "No se pudo leer lo guardado. Inténtalo de nuevo." };

  const porClave = new Map(actuales.map((e) => [`${e.persona_id}-${e.producto_id}`, e]));
  const cambios = [];
  const borrar = [];
  for (const nuevo of nuevos) {
    const actual = porClave.get(`${nuevo.persona_id}-${nuevo.producto_id}`);
    if (nuevo.cajas === null) {
      if (actual) borrar.push(actual.id);
    } else if (!actual || Number(actual.cajas) !== nuevo.cajas) {
      cambios.push({ fecha, ...nuevo });
    }
  }

  if (cambios.length) {
    const { error } = await supabase.from("maq_entregas").upsert(cambios, { onConflict: "fecha,persona_id,producto_id" });
    if (error) return { error: "No se pudo guardar. Inténtalo de nuevo." };
  }
  if (borrar.length) {
    const { error } = await supabase.from("maq_entregas").delete().in("id", borrar);
    if (error) return { error: "Se guardaron las cantidades, pero no se pudieron borrar las vacías." };
  }

  revalidatePath("/");
  return { ok: `Guardado: ${cambios.length} cambios, ${borrar.length} borrados.` };
}

export async function guardarProducto(_estado, formData) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return { error: "Tu cuenta no está autorizada." };

  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return { error: "El nombre es obligatorio." };

  const producto = { nombre };
  try {
    for (const campo of ["precio_venta", "costo_unitario", "unidades_por_caja"]) {
      producto[campo] = leerNumero(formData.get(campo), { entero: campo === "unidades_por_caja" });
      if (producto[campo] === 0) return { error: "Los valores deben ser mayores que cero, o quedar vacíos." };
    }
  } catch (error) {
    return { error: error.message };
  }

  const id = Number(formData.get("id"));
  if (id) producto.activo = formData.get("activo") === "on";
  const consulta = id
    ? supabase.from("maq_productos").update(producto).eq("id", id)
    : supabase.from("maq_productos").insert(producto);
  const { error } = await consulta;
  if (error) {
    return { error: error.code === "23505" ? "Ya existe un producto con ese nombre." : "No se pudo guardar el producto." };
  }

  revalidatePath("/productos");
  revalidatePath("/resumen");
  return { ok: "Guardado." };
}

export async function guardarPersona(_estado, formData) {
  const { supabase, autorizado } = await exigirSesion();
  if (!autorizado) return { error: "Tu cuenta no está autorizada." };

  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) return { error: "El nombre es obligatorio." };

  const persona = { nombre };
  const id = Number(formData.get("id"));
  if (id) persona.activo = formData.get("activo") === "on";
  const consulta = id
    ? supabase.from("maq_personas").update(persona).eq("id", id)
    : supabase.from("maq_personas").insert(persona);
  const { error } = await consulta;
  if (error) {
    return { error: error.code === "23505" ? "Ya existe un empleado con ese nombre." : "No se pudo guardar el empleado." };
  }

  for (const ruta of ["/", "/mes", "/resumen", "/personas"]) revalidatePath(ruta);
  return { ok: "Guardado." };
}
