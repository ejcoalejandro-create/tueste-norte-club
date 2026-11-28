'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearSuscripcion } from './actions';
import type { Plan } from '@/db/schema';

export default function ElegirPlan({ planes }: { planes: Plan[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const planId = Number(new FormData(e.currentTarget).get('planId'));
    const resultado = await crearSuscripcion(planId);

    setEnviando(false);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-4">
      <select name="planId" required className="w-full rounded border border-stone-300 px-3 py-2">
        {planes.map((plan) => (
          <option key={plan.id} value={plan.id}>
            {plan.nombre} · {plan.gramosAlMes} g al mes · {plan.precioMensual.toFixed(2)} €
          </option>
        ))}
      </select>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-amber-800 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {enviando ? 'Guardando…' : 'Elegir plan'}
      </button>
    </form>
  );
}