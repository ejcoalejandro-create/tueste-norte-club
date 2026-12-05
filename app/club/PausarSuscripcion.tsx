'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { pausarSuscripcion } from './actions';
import { MESES_PAUSA } from '@/lib/pausa';

// inicioPausa: fecha ya formateada en el servidor ("1 de enero de 2027").
export default function PausarSuscripcion({ inicioPausa }: { inicioPausa: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      // Aquí no se valida el plazo: lo decide el servidor.
      const meses = Number(new FormData(e.currentTarget).get('meses'));
      const resultado = await pausarSuscripcion(meses);
      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      router.refresh();
    } catch {
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={manejarEnvio} className="space-y-3">
      <label htmlFor="meses" className="block text-sm text-stone-600">
        Pausar durante
      </label>
      <select id="meses" name="meses" className="w-full rounded border border-stone-300 px-3 py-2">
        {MESES_PAUSA.map((n) => (
          <option key={n} value={n}>
            {n} {n === 1 ? 'mes' : 'meses'}
          </option>
        ))}
      </select>
      <p className="text-sm text-stone-600">
        Tu pedido de este mes no cambia. La pausa empieza el {inicioPausa}.
      </p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="rounded bg-amber-800 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {enviando ? 'Pausando…' : 'Pausar suscripción'}
      </button>
    </form>
  );
}
