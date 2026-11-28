'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { clientes, planes } from '@/db/schema';
import { getAuth } from '@/lib/auth';
import { headers } from 'next/headers';

type Resultado = { ok: true } | { ok: false; error: string };

export async function crearSuscripcion(planId: number): Promise<Resultado> {
  // 1) Quién es: sale de la cookie de sesión, nunca de un dato que mande el navegador.
 const cabeceras = await headers();
const session = await getAuth().api.getSession({ headers: cabeceras });
  if (!session) {
    return { ok: false, error: 'Tienes que iniciar sesión.' };
  }

  // 2) Validación: el plan tiene que ser un entero y existir.
  if (!Number.isInteger(planId)) {
    return { ok: false, error: 'Plan no válido.' };
  }

  const db = getDb();
  const plan = await db.query.planes.findFirst({ where: eq(planes.id, planId) });
  if (!plan) {
    return { ok: false, error: 'Ese plan no existe.' };
  }

  // 3) Una sola suscripción por usuario.
  const existente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
  });
  if (existente) {
    return { ok: true };
  }

  try {
    await db.insert(clientes).values({ userId: session.user.id, planId: plan.id });
  } catch {
    return { ok: false, error: 'No se pudo crear la suscripción. Inténtalo de nuevo.' };
  }

  revalidatePath('/club');
  return { ok: true };
}