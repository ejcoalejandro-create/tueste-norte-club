# Club Tueste Norte — área de socios

Área de socios del **Club Tueste Norte** (suscripción mensual de café de especialidad).
Cada socio entra con su email y contraseña, ve **su** suscripción y **sus** pedidos, y la aplicación está
publicada en internet.

**URL pública:** https://tueste-norte-club.ejcoalejandro.workers.dev

Hecho con Next.js 16 (App Router), TypeScript, Tailwind CSS 4, **better-auth** (login con email y contraseña),
**Drizzle ORM** y **Cloudflare D1** (SQLite), desplegado en **Cloudflare Workers** con `@opennextjs/cloudflare`.

## Cómo arrancarlo en local

Requisito: Node.js 20.9 o superior.

```bash
npm install
```

1. Crea un archivo `.env.local` (no se sube a Git; hay una plantilla en `.env.example`):

   ```
   BETTER_AUTH_SECRET=<un texto aleatorio de al menos 32 caracteres>
   BETTER_AUTH_URL=http://localhost:3000
   ```

   Un secret de ejemplo se genera con `openssl rand -base64 32`, o en PowerShell con
   `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`.

2. Crea las tablas y los planes en la base D1 **local** (una copia simulada en `.wrangler/`, ignorada por Git):

   ```bash
   npx wrangler d1 migrations apply tueste-norte-club --local
   ```

3. Arranca:

   ```bash
   npm run dev        # http://localhost:3000
   ```

Para probar la app en el motor de Workers (más parecido a producción): `npm run preview`.
En ese modo los valores de `.env.local` no se leen: se ponen en un archivo `.dev.vars` (también ignorado por Git).

El `database_id` de `wrangler.jsonc` es el de mi base D1 en Cloudflare. En local no se usa; quien quiera desplegar su
propia copia debe crear su base con `npx wrangler d1 create` y sustituir ese identificador.

## Rutas

| Ruta | Acceso | Qué hace |
|---|---|---|
| `/` | público | Portada con los cafés del mes |
| `/cafes`, `/cafes/[slug]` | público | Catálogo y detalle de cada café |
| `/registro` | público | Crea la cuenta y elige plan (los planes se leen de la base de datos) |
| `/login` | público | Entrar |
| `/club` | **con sesión** | Suscripción del usuario (plan, gramos al mes, precio). Si aún no tiene plan, permite elegirlo |
| `/club/pedidos` | **con sesión** | Pedidos del usuario agrupados por mes, con su estado |
| `/club/perfil` | **con sesión** | Nombre, email y cierre de sesión |
| `GET /api/pedidos` | **con sesión** | Pedidos del usuario en JSON (`?estado=` opcional) |
| `/api/auth/*` | — | Rutas internas de better-auth (registro, login, logout, sesión) |

Sin sesión, cualquier página de `/club` redirige a `/login`, y `/api/pedidos` responde `401`.

## Base de datos

D1 (SQLite) con Drizzle. El schema está en `db/schema.ts` y `db/auth-schema.ts`.

| Tabla | Para qué |
|---|---|
| `user`, `session`, `account`, `verification` | Tablas de better-auth. La contraseña se guarda **como hash** en `account`, nunca en claro |
| `planes` | Catálogo: nombre, gramos al mes y precio mensual. Está en la base de datos y no escrito en las páginas, para poder subir precios |
| `clientes` | La suscripción: `userId` (único, clave foránea a `user`) y `planId` (clave foránea a `planes`) |
| `pedidos` | Pedido de un cliente: mes (`AAAA-MM`), café y estado (`pendiente`, `tostando`, `enviado`, `entregado`) |

Los pedidos los introduce la tostaduría a mano. Para añadir uno a un socio por su email:

```bash
npx wrangler d1 execute tueste-norte-club --remote --command "INSERT INTO pedidos (cliente_id, mes, cafe, estado) SELECT c.id, '2026-11', 'Amanecer', 'tostando' FROM clientes c JOIN user u ON u.id = c.user_id WHERE u.email = 'socio@ejemplo.com'"
```

(`--local` en lugar de `--remote` para la base de desarrollo.)

### Migraciones

Las genera Drizzle y las aplica wrangler:

```bash
npm run db:generate                                              # tras cambiar el schema
npx wrangler d1 migrations apply tueste-norte-club --local       # base de desarrollo
npx wrangler d1 migrations apply tueste-norte-club --remote      # base de producción
```

`drizzle/0001_planes_iniciales.sql` es una migración manual que inserta los tres planes (Pequeño, Habitual y
Familiar), para que existan también en producción.

## Seguridad: cada usuario ve solo lo suyo

- **El servidor decide quién eres** a partir de la cookie de sesión. Ninguna página, formulario ni API recibe un
  `userId` o un `clienteId` desde fuera, así que no hay ids que cambiar en la URL.
- `lib/sesion.ts` (`exigirSesion`) se llama en **cada** página de `/club`, además del layout, porque los layouts de Next.js
  no se vuelven a ejecutar al navegar entre páginas hijas.
- Las consultas de pedidos filtran siempre por el cliente del usuario de la sesión (`clientes.userId = session.user.id`).
- La Server Action `crearSuscripcion` (`app/club/actions.ts`) es una ruta HTTP pública, así que comprueba la sesión,
  valida que el plan exista y toma el `userId` de la sesión, no del navegador.
- `GET /api/pedidos` hace lo mismo: `401` sin sesión, `400` si `?estado=` no es válido, y devuelve solo los pedidos propios.
- La cookie de sesión es `HttpOnly`: el JavaScript de la página no puede leerla, lo que impide que un script inyectado (XSS) la robe.

### Prueba realizada

Con dos cuentas creadas en la URL pública, en ventanas privadas distintas, cada una ve en `/club/pedidos` y en
`/api/pedidos` únicamente su pedido; sin sesión, `/club` redirige a `/login` y `/api/pedidos` responde `401`.

## API: `GET /api/pedidos`

Devuelve los pedidos del usuario con sesión, del mes más reciente al más antiguo.

| | |
|---|---|
| **Método** | `GET` |
| **Parámetro opcional** | `estado`: `pendiente`, `tostando`, `enviado` o `entregado` |
| **Respuestas** | `200` con un array JSON · `400` si `estado` no es válido · `401` sin sesión |

Ejemplo de respuesta:

```json
[
  {
    "id": 1,
    "mes": "2026-11",
    "cafe": "Amanecer",
    "estado": "tostando",
    "plan": { "nombre": "Habitual", "gramosAlMes": 500, "precioMensual": 22 }
  }
]
```

Sin sesión:

```bash
curl.exe -i https://tueste-norte-club.ejcoalejandro.workers.dev/api/pedidos
```

```
HTTP/1.1 401 Unauthorized
{"error":"No autenticado. Inicia sesión para consultar tus pedidos."}
```

Con sesión, basta abrir la URL en el navegador donde has iniciado sesión (o enviar la cookie de sesión con `curl`).

## Despliegue en Cloudflare

```bash
npx wrangler login                                   # una vez
npx wrangler d1 migrations apply tueste-norte-club --remote
npx wrangler secret put BETTER_AUTH_SECRET           # un secret distinto al de local
npx wrangler secret put BETTER_AUTH_URL              # https://tueste-norte-club.ejcoalejandro.workers.dev
npm run deploy
```

Ningún secret está en el repositorio: `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL` viven cifrados en Cloudflare,
y `.env.local` y `.dev.vars` están en el `.gitignore`.

## Decisiones y detalles técnicos

- **`getDb()` y `getAuth()` son funciones**, no constantes: el binding `env.DB` de D1 solo existe dentro de una petición,
  y al cargar el módulo no hay entorno. Cada función crea la conexión cuando se necesita.
- **Las cabeceras se leen antes de crear `auth`** (`lib/sesion.ts`): es lo que marca la ruta como dinámica. Si no, el build
  intenta generar `/club` como página estática y falla porque no hay entorno de Cloudflare.
- **El plan se elige al registrarse.** Si una cuenta se crea sin plan, `/club` permite elegirlo.
- **La barra de navegación** usa `useSession()` en un componente de cliente pequeño (`MenuUsuario`): así el resto de páginas
  siguen siendo estáticas, y la seguridad real se comprueba en el servidor.
- **`cacheComponents` y `partialPrefetching` están desactivados** en `next.config.ts`: no son compatibles con las páginas
  dinámicas que usamos (`force-dynamic`) y el adaptador de Cloudflare todavía no soporta Cache Components por completo.
- OpenNext avisa de que no es del todo compatible con Windows; el build y el despliegue funcionaron igualmente.

## Limitaciones conocidas

- No hay verificación de email ni recuperación de contraseña.
- Los pedidos se crean a mano con SQL; no hay panel de administración.
- Un usuario tiene una única suscripción y no puede cambiar de plan desde la web.

## Estructura

```
app/          páginas, Server Actions y Route Handlers (sin carpeta src)
components/   Cabecera, MenuUsuario, BotonLogout, EtiquetaEstado, TarjetaCafe...
data/         cafes.ts y datos de ejemplo de la semana 6
db/           schema.ts, auth-schema.ts e index.ts (getDb)
drizzle/      migraciones SQL generadas por Drizzle
lib/          auth.ts (getAuth), auth-client.ts y sesion.ts (exigirSesion)
```