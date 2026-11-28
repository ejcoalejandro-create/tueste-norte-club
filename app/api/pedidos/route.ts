import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { clientes, ESTADOS_PEDIDO, pedidos, type EstadoPedido } from '@/db/schema';
import { getAuth } from '@/lib/auth';

// La respuesta depende de quién pregunta: se calcula en cada petición.
export const dynamic = 'force-dynamic';

function esEstadoValido(valor: string): valor is EstadoPedido {
  return (ESTADOS_PEDIDO as readonly string[]).includes(valor);
}

export async function GET(request: Request) {
  // 1) Sin sesión no hay datos: 401.
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) {
    return Response.json(
      { error: 'No autenticado. Inicia sesión para consultar tus pedidos.' },
      { status: 401 },
    );
  }

  // 2) Filtro opcional ?estado=... ; un valor desconocido es un error del cliente.
  const estado = new URL(request.url).searchParams.get('estado');
  if (estado !== null && !esEstadoValido(estado)) {
    return Response.json(
      {
        error: `Estado no válido: "${estado}". Valores admitidos: ${ESTADOS_PEDIDO.join(', ')}.`,
      },
      { status: 400 },
    );
  }

  // 3) Solo los pedidos del cliente que corresponde al usuario de la sesión.
  const db = getDb();
  const cliente = await db.query.clientes.findFirst({
    where: eq(clientes.userId, session.user.id),
    with: { plan: true },
  });

  if (!cliente) {
    return Response.json([]);
  }

  const lista = await db.query.pedidos.findMany({
    where: and(eq(pedidos.clienteId, cliente.id), estado ? eq(pedidos.estado, estado) : undefined),
    orderBy: (pedido, { asc, desc }) => [desc(pedido.mes), asc(pedido.id)],
  });

  return Response.json(
    lista.map((pedido) => ({
      id: pedido.id,
      mes: pedido.mes,
      cafe: pedido.cafe,
      estado: pedido.estado,
      plan: {
        nombre: cliente.plan.nombre,
        gramosAlMes: cliente.plan.gramosAlMes,
        precioMensual: cliente.plan.precioMensual,
      },
    })),
  );
}