import { FormularioLogin } from "./formulario";

export default function Login() {
  return (
    <main className="login">
      <header className="text-center">
        <h1 className="text-3xl">Máquinas</h1>
        <p className="text-sm text-tenue">Registro diario de entregas</p>
      </header>
      <FormularioLogin />
    </main>
  );
}
