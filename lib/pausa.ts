import type { Cliente } from '@/db/schema';

// Plazos de pausa permitidos, en meses.
export const MESES_PAUSA = [1, 2, 3];

// Mes en curso como 'AAAA-MM' en hora de Madrid. El Worker corre en UTC: sin la zona horaria,
// las primeras horas del día 1 de cada mes contarían todavía como el mes anterior.
export function mesActual(ahora: Date = new Date()): string {
  const formato = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: 'numeric',
  });
  const partes = Object.fromEntries(formato.formatToParts(ahora).map((p) => [p.type, p.value]));
  // El cero a la izquierda lo ponemos nosotros: con 'es-ES', month: '2-digit' devuelve '1' en enero.
  return `${partes.year}-${partes.month.padStart(2, '0')}`;
}

// Suma n meses a un mes 'AAAA-MM'. Ejemplo: sumarMeses('2026-12', 1) === '2027-01'.
export function sumarMeses(mes: string, n: number): string {
  const [anio, numero] = mes.split('-').map(Number);
  return new Date(Date.UTC(anio, numero - 1 + n, 1)).toISOString().slice(0, 7);
}

// Primer día de un mes 'AAAA-MM', para mostrarlo. Ejemplo: '2027-03' → '1 de marzo de 2027'.
export function primerDiaDe(mes: string): string {
  const [anio, numero] = mes.split('-').map(Number);
  return new Date(Date.UTC(anio, numero - 1, 1)).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Pausada desde que se pide la pausa hasta el mes de reanudación (sin incluirlo).
// Los meses 'AAAA-MM' se pueden comparar como texto.
export function estaPausada(cliente: Pick<Cliente, 'reanudaEn'>, mes: string): boolean {
  return cliente.reanudaEn !== null && mes < cliente.reanudaEn;
}
