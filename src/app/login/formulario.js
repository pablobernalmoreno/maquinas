"use client";

import { useActionState } from "react";
import { entrar } from "./actions";

export function FormularioLogin() {
  const [estado, accion, pendiente] = useActionState(entrar, {});
  return (
    <form action={accion} className="tarjeta columna">
      <label>
        Correo
        <input name="correo" type="email" autoComplete="username" defaultValue={estado.correo} required />
      </label>
      <label>
        Contraseña
        <input name="clave" type="password" autoComplete="current-password" required />
      </label>
      {estado.error && <p className="error" role="alert">{estado.error}</p>}
      <button disabled={pendiente}>{pendiente ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
