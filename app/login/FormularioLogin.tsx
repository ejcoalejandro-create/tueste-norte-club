'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function FormularioLogin() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const datos = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.email({
      email: String(datos.get('email') ?? ''),
      password: String(datos.get('password') ?? ''),
    });

    setEnviando(false);
    if (error) {
      setError(error.message ?? 'Email o contraseña incorrectos.');
      return;
    }

    router.push('/club/perfil');
    router.refresh();
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Email</span>
        <input name="email" type="email" required className="mt-1 w-full rounded border border-stone-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Contraseña</span>
        <input name="password" type="password" required className="mt-1 w-full rounded border border-stone-300 px-3 py-2" />
      </label>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-amber-800 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>

      <p className="text-sm text-stone-600">
        ¿Todavía no tienes cuenta?{' '}
        <Link href="/registro" className="text-amber-800 hover:underline">Regístrate</Link>
      </p>
    </form>
  );
}