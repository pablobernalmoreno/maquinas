"use client";

import { startTransition, useActionState } from "react";

/** Envía sin que React vacíe los campos, para no perder lo escrito si hay un error. */
export function useFormulario(accion) {
  const [estado, enviar, pendiente] = useActionState(accion, {});
  function enviarDatos(datos) {
    startTransition(() => enviar(datos));
  }
  function onSubmit(evento) {
    evento.preventDefault();
    enviarDatos(new FormData(evento.currentTarget));
  }
  return { estado, pendiente, onSubmit, enviarDatos };
}
