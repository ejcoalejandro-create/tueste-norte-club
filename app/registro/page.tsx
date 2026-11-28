import FormularioRegistro from './FormularioRegistro';

export default function PaginaRegistro() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold text-stone-900">Crear cuenta</h1>
      <FormularioRegistro />
    </main>
  );
}