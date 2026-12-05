Fallo 1. Token de administrador escrito directamente en el código
Dónde está:
const ADMIN_TOKEN = "tn-admin-2026-cafetera";
Qué puede pasar:
El token de administrador está visible en el código. Si alguien accede al repositorio, podría conocerlo y utilizarlo para borrar valoraciones sin permiso.
Cómo lo corregiría:
Guardaría el token en una variable de entorno para que no aparezca directamente en el código.
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

Fallo 2. Posible SQL Injection
Dónde está:
sql.raw(
  `DELETE FROM valoraciones WHERE usuario_id = '${usuarioId}' AND cafe_id = '${cafeId}'`
)
Qué puede pasar:
Se utilizan datos que llegan del usuario directamente en las consultas SQL. Una persona podría introducir datos manipulados para modificar las consultas y borrar información que no debería.
Cómo lo corregiría:
Utilizaría las consultas de Drizzle en lugar de construir las consultas SQL manualmente.

await db.delete(valoraciones).where(
  eq(valoraciones.id, id)
);

Fallo 3. No se validan los datos recibidos
Dónde está:
const body = await request.json();
const { usuarioId, cafeId, puntuacion, comentario } = body;
Qué puede pasar:
El programa recibe los datos, pero no comprueba si son correctos.
Por ejemplo, alguien podría enviar una puntuación de 500 cuando las valoraciones deberían estar entre 1 y 5.
También podría enviar campos vacíos o datos incorrectos.
Cómo lo corregiría:
Añadiría comprobaciones antes de guardar la valoración.

if (
  typeof puntuacion !== "number" ||
  puntuacion < 1 ||
  puntuacion > 5
) {
  return NextResponse.json(
    { error: "Puntuación inválida" },
    { status: 400 }
  );
}

Fallo 4. No se comprueba la identidad del usuario
Dónde está:
const { usuarioId, cafeId, puntuacion, comentario } = body;
Qué puede pasar:
El programa acepta el identificador de usuario que recibe desde el cliente, sin comprobar si realmente pertenece a la persona que está utilizando la aplicación.
Por ejemplo, un usuario podría enviar el identificador de otra persona y guardar una valoración en su nombre.
Cómo lo corregiría:
Comprobaría que el usuario ha iniciado sesión y obtendría su identificador desde la sesión del servidor, en lugar de recibirlo directamente del body.

const session = await auth();

if (!session?.user?.id) {
  return NextResponse.json(
    { error: "No autorizado" },
    { status: 401 }
  );
}
