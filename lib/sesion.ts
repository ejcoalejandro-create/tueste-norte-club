import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth';

export async function exigirSesion() {
  // Primero las cabeceras: es lo que marca la ruta como dinámica (depende de la petición).
  const cabeceras = await headers();

  const session = await getAuth().api.getSession({ headers: cabeceras });

  if (!session) {
    redirect('/login');
  }

  return session;
}