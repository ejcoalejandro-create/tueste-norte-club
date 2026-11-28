'use client';

import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function BotonLogout() {
  const router = useRouter();

  async function cerrarSesion() {
    await authClient.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={cerrarSesion}
      className="rounded border border-stone-400 px-4 py-2 text-stone-800 hover:bg-stone-100"
    >
      Cerrar sesión
    </button>
  );
}