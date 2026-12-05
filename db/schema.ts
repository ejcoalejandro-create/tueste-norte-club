import { relations } from 'drizzle-orm';
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { user } from './auth-schema';

export const ESTADOS_PEDIDO = ['pendiente', 'tostando', 'enviado', 'entregado'] as const;
export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

export const planes = sqliteTable('planes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull(),
  gramosAlMes: integer('gramos_al_mes').notNull(),
  precioMensual: real('precio_mensual').notNull(),
});

export const clientes = sqliteTable('clientes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id')
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  planId: integer('plan_id')
    .notNull()
    .references(() => planes.id),
  creadoEn: text('creado_en')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  // Pausa vigente o última pausa, como meses 'AAAA-MM': sin pedido desde pausaDesde (incluido)
  // hasta reanudaEn (excluido). NULL si nunca ha pausado.
  pausaDesde: text('pausa_desde'),
  reanudaEn: text('reanuda_en'),
});

export const pedidos = sqliteTable('pedidos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  clienteId: integer('cliente_id')
    .notNull()
    .references(() => clientes.id, { onDelete: 'cascade' }),
  mes: text('mes').notNull(),
  cafe: text('cafe').notNull(),
  estado: text('estado', { enum: ESTADOS_PEDIDO }).notNull().default('pendiente'),
});

export const planesRelations = relations(planes, ({ many }) => ({
  clientes: many(clientes),
}));

export const clientesRelations = relations(clientes, ({ one, many }) => ({
  user: one(user, { fields: [clientes.userId], references: [user.id] }),
  plan: one(planes, { fields: [clientes.planId], references: [planes.id] }),
  pedidos: many(pedidos),
}));

export const pedidosRelations = relations(pedidos, ({ one }) => ({
  cliente: one(clientes, { fields: [pedidos.clienteId], references: [clientes.id] }),
}));

export type Plan = typeof planes.$inferSelect;
export type Cliente = typeof clientes.$inferSelect;
export type Pedido = typeof pedidos.$inferSelect;

export * from './auth-schema';