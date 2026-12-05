'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { reanudarSuscripcion } from './actions';

export default function ReanudarSuscripcion() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function reanudar() {
    setError(null);
    setEnviando(true);

    try {
      const resultado = await reanudarSuscripcion();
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
    <div className="space-y-3">
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="button"
        onClick={reanudar}
        disabled={enviando}
        className="rounded bg-amber-800 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {enviando ? 'Reanudando…' : 'Reanudar suscripción'}
      </button>
    </div>
  );
}
