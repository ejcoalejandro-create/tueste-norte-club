import { asc } from 'drizzle-orm';
import { getDb } from '@/db';
import { planes } from '@/db/schema';
import FormularioRegistro from './FormularioRegistro';

export const dynamic = 'force-dynamic';

export default async function PaginaRegistro() {
  const listaPlanes = await getDb().select().from(planes).orderBy(asc(planes.precioMensual));

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold text-stone-900">Hazte socio</h1>
      <FormularioRegistro planes={listaPlanes} />
    </main>
  );
}