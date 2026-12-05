# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Área de socios del Club Tueste Norte (suscripción mensual de café). Next.js 16 (App Router, sin `src/`), TypeScript,
Tailwind CSS 4, better-auth (email + contraseña), Drizzle ORM sobre Cloudflare D1, desplegado en Cloudflare Workers con
`@opennextjs/cloudflare`. Código, nombres, mensajes de UI y documentación están en **español**; mantén ese idioma.

## Comandos

```bash
npm run dev                # Next dev en http://localhost:3000 (lee .env.local; D1 local vía initOpenNextCloudflareForDev)
npm run lint               # ESLint
npm run build              # next build
npm run preview            # build OpenNext + runtime de Workers en local (lee .dev.vars, no .env.local)
npm run deploy             # build OpenNext + despliegue a Cloudflare
npm run cf-typegen         # regenera cloudflare-env.d.ts tras cambiar bindings en wrangler.jsonc
npm run db:generate        # genera migración SQL en drizzle/ tras cambiar db/schema.ts

npx wrangler d1 migrations apply tueste-norte-club --local    # aplicar migraciones a la D1 local (.wrangler/)
npx wrangler d1 migrations apply tueste-norte-club --remote   # producción
npx wrangler d1 execute tueste-norte-club --local --command "SELECT ..."
```

No hay suite de tests. Variables necesarias: `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL` (plantilla en `.env.example`;
en producción son secrets de Wrangler).

## Arquitectura

- **Acceso a datos por petición.** `getDb()` (`db/index.ts`) y `getAuth()` (`lib/auth.ts`) son funciones, no constantes:
  el binding `env.DB` solo existe dentro de una petición (`getCloudflareContext()`). No las conviertas en singletons de módulo.
- **Schema.** `db/schema.ts` (tablas de dominio `planes`, `clientes`, `pedidos` + relaciones Drizzle) reexporta
  `db/auth-schema.ts` (tablas de better-auth: `user`, `session`, `account`, `verification`). `clientes` es la suscripción:
  un registro por `userId` (único). El estado activa/pausada no se guarda: se deriva de `pausaDesde`/`reanudaEn`
  (meses `AAAA-MM`) con `estaPausada()` de `lib/pausa.ts`; no hay cron. Los estados de pedido viven en `ESTADOS_PEDIDO`. Columnas en snake_case en SQL,
  camelCase en TS.
- **Migraciones.** Las genera drizzle-kit en `drizzle/` y las aplica wrangler (`migrations_dir` en `wrangler.jsonc`).
  `drizzle/0001_planes_iniciales.sql` es manual (inserta los planes); no la regeneres ni la borres.
- **Datos estáticos vs. BD.** `data/` (cafés, métodos, socio de ejemplo) son datos en código para las páginas públicas
  y los ejercicios; planes, suscripciones y pedidos están siempre en D1.

### Modelo de seguridad (invariante)

- La identidad sale **siempre** de la cookie de sesión en el servidor. Ninguna página, Server Action ni API acepta
  `userId`/`clienteId` del cliente; las consultas filtran por `clientes.userId = session.user.id`.
- Páginas de `/club`: llaman a `exigirSesion()` (`lib/sesion.ts`) en **cada** página además del layout, porque los
  layouts no se re-ejecutan al navegar entre páginas hijas.
- `exigirSesion()` lee `headers()` antes de crear `auth`: eso marca la ruta como dinámica. Sin ello el build intenta
  prerenderizar `/club` y falla por falta de entorno Cloudflare.
- Server Actions (`app/club/actions.ts`) son endpoints públicos: comprueban sesión ellas mismas
  (`getAuth().api.getSession({ headers })`), validan la entrada y devuelven `{ ok: true } | { ok: false; error }`.
- Route Handlers (`app/api/pedidos/route.ts`): `force-dynamic`, `401` sin sesión, `400` ante parámetros inválidos.
- En cliente, `MenuUsuario` usa `useSession()` (`lib/auth-client.ts`) solo para la UI; no es control de acceso.

## Otras carpetas

- `app/ejercicios/` y `ejercicios/`: ejercicios de curso (páginas de práctica y documentos de revisión), no forman parte
  del área de socios.
- `specs/`: especificaciones de funcionalidades. La rama actual implementa `specs/pausa-suscripcion.md`
  (pausar/reanudar suscripción); úsala como fuente de requisitos y criterios de aceptación.

## Notas

- OpenNext avisa de que no es del todo compatible con Windows; build y despliegue funcionan igualmente.
- Limitaciones conocidas: sin verificación de email ni recuperación de contraseña; pedidos insertados a mano por SQL;
  una única suscripción por usuario sin cambio de plan.
