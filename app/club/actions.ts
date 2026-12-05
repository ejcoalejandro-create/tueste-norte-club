'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { clientes, planes } from '@/db/schema';
import { getAuth } from '@/lib/auth';
import { estaPausada, MESES_PAUSA, mesActual, sumarMeses } from '@/lib/pausa';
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

export async function pausarSuscripcion(meses: number): Promise<Resultado> {
  // 1) Quién es: sale de la cookie de sesión.
  const cabeceras = await headers();
  const session = await getAuth().api.getSession({ headers: cabeceras });
  if (!session) {
    return { ok: false, error: 'Tienes que iniciar sesión.' };
  }

  // 2) El plazo llega del navegador: solo vale 1, 2 o 3. includes() compara también el tipo,
  //    así que rechaza 0, 4, negativos, decimales, NaN y texto.
  if (!MESES_PAUSA.includes(meses)) {
    return { ok: false, error: 'Elige una pausa de 1, 2 o 3 meses.' };
  }

  // 3) Hace falta una suscripción, y no puede estar ya pausada.
  const db = getDb();
  const cliente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
  });
  if (!cliente) {
    return { ok: false, error: 'No tienes una suscripción que pausar.' };
  }

  const mes = mesActual();
  if (estaPausada(cliente, mes)) {
    return { ok: false, error: 'Tu suscripción ya está pausada.' };
  }

  // 4) La pausa empieza el mes siguiente, así que el pedido de este mes no cambia.
  const pausaDesde = sumarMeses(mes, 1);
  try {
    await db
      .update(clientes)
      .set({ pausaDesde, reanudaEn: sumarMeses(pausaDesde, meses) })
      .where(eq(clientes.userId, session.user.id));
  } catch (error) {
    console.error('pausarSuscripcion falló:', error);
    return { ok: false, error: 'No se pudo pausar la suscripción. Inténtalo de nuevo.' };
  }

  revalidatePath('/club');
  return { ok: true };
}

export async function reanudarSuscripcion(): Promise<Resultado> {
  // 1) Quién es: sale de la cookie de sesión.
  const cabeceras = await headers();
  const session = await getAuth().api.getSession({ headers: cabeceras });
  if (!session) {
    return { ok: false, error: 'Tienes que iniciar sesión.' };
  }

  // 2) Solo se reanuda una suscripción que existe y está pausada.
  const db = getDb();
  const cliente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
  });
  if (!cliente) {
    return { ok: false, error: 'No tienes una suscripción que reanudar.' };
  }

  const mes = mesActual();
  if (!estaPausada(cliente, mes)) {
    return { ok: false, error: 'Tu suscripción ya está activa.' };
  }

  // 3) Vuelve a estar activa el día 1 del mes siguiente. Estando pausada, esa fecha nunca es
  //    posterior a la que ya tenía: en el último mes de la pausa, el valor no cambia.
  try {
    await db
      .update(clientes)
      .set({ reanudaEn: sumarMeses(mes, 1) })
      .where(eq(clientes.userId, session.user.id));
  } catch (error) {
    console.error('reanudarSuscripcion falló:', error);
    return { ok: false, error: 'No se pudo reanudar la suscripción. Inténtalo de nuevo.' };
  }

  revalidatePath('/club');
  return { ok: true };
}