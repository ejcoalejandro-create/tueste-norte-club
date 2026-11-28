'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { crearSuscripcion } from '@/app/club/actions';
import type { Plan } from '@/db/schema';

export default function FormularioRegistro({ planes }: { planes: Plan[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const datos = new FormData(e.currentTarget);
    const planId = Number(datos.get('planId'));

    const { error } = await authClient.signUp.email({
      name: String(datos.get('nombre') ?? ''),
      email: String(datos.get('email') ?? ''),
      password: String(datos.get('password') ?? ''),
    });

    if (error) {
      setEnviando(false);
      setError(error.message ?? 'No se pudo crear la cuenta.');
      return;
    }

    // Con la cuenta creada ya hay sesión: la acción crea la suscripción del usuario de esa sesión.
    // Si fallara, /club permite elegir plan, así que seguimos igualmente.
    await crearSuscripcion(planId);

    router.push('/club');
    router.refresh();
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Nombre</span>
        <input name="nombre" required className="mt-1 w-full rounded border border-stone-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Email</span>
        <input name="email" type="email" required className="mt-1 w-full rounded border border-stone-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Contraseña (mínimo 8 caracteres)</span>
        <input name="password" type="password" required minLength={8} className="mt-1 w-full rounded border border-stone-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-stone-700">Plan</span>
        <select name="planId" required className="mt-1 w-full rounded border border-stone-300 px-3 py-2">
          {planes.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.nombre} · {plan.gramosAlMes} g al mes · {plan.precioMensual.toFixed(2)} €
            </option>
          ))}
        </select>
      </label>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-amber-800 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>

      <p className="text-sm text-stone-600">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-amber-800 hover:underline">Entrar</Link>
      </p>
    </form>
  );
}