import FormularioLogin from './FormularioLogin';

export default function PaginaLogin() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold text-stone-900">Entrar al club</h1>
      <FormularioLogin />
    </main>
  );
}