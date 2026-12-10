"use client";

import { startTransition, useActionState } from "react";

/** Envía sin que React vacíe los campos, para no perder lo escrito si hay un error. */
export function useFormulario(accion) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  function onSubmit(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    startTransition(() => enviar(datos));
  }
  return { estado, pendiente, onSubmit };
}
