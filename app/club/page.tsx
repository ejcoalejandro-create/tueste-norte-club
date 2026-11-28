import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { clientes, planes } from '@/db/schema';
import { exigirSesion } from '@/lib/sesion';
import ElegirPlan from './ElegirPlan';

export default async function PaginaClub() {
  const session = await exigirSesion();
  const db = getDb();

  // La suscripción se busca por el usuario de la sesión, nunca por un id que venga de fuera.
  const cliente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
    with: { plan: true },
  });

  if (!cliente) {
    const listaPlanes = await db.select().from(planes).orderBy(asc(planes.precioMensual));
    return (
      <main className="mx-auto max-w-md p-6">
        <h1 className="text-3xl font-bold text-stone-900">Hola, {session.user.name}</h1>
        <p className="mt-2 text-stone-600">Todavía no tienes un plan. Elige uno para empezar.</p>
        <div className="mt-6">
          <ElegirPlan planes={listaPlanes} />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <p className="text-sm font-medium uppercase tracking-wide text-amber-800">Área de socios</p>
      <h1 className="mt-1 text-3xl font-bold text-stone-900">Hola, {session.user.name}</h1>
      <p className="mt-1 text-stone-600">
        Socio desde el {new Date(cliente.creadoEn).toLocaleDateString('es-ES', { dateStyle: 'long' })}.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-stone-900">Tu suscripción</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-600">Plan</p>
          <p className="font-semibold text-stone-900">{cliente.plan.nombre}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-600">Café al mes</p>
          <p className="font-semibold text-stone-900">{cliente.plan.gramosAlMes} g</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-sm text-stone-600">Precio mensual</p>
          <p className="font-semibold text-stone-900">{cliente.plan.precioMensual.toFixed(2)} €</p>
        </div>
      </div>

      <p className="mt-6">
        <Link href="/club/pedidos" className="font-medium text-amber-800 hover:underline">
          Ver mis pedidos →
        </Link>
      </p>
    </main>
  );
}