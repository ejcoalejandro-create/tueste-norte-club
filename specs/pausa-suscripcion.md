# Spec: pausa de suscripción

## Contexto
Un socio del club tiene un plan de suscripción con el que recibe café cada mes. Actualmente no puede suspender la suscripción: su única opción es darse de baja y perder su plan. Nuestro cliente nos pide poder pausarla para no perder a los socios activos. También plantea que los socios puedan cambiarse a un plan con más café.

## Objetivo
Permitir al socio con suscripción activa pausarla durante un plazo limitado y reanudarla, sin darse de baja y conservando su plan.

## Requisitos
1. Un socio con sesión y con suscripción activa puede pausarla sin darse de baja.
2. El socio elige un plazo de pausa de 1, 2 o 3 meses.
3. La pausa empieza el primer día del mes siguiente a la solicitud, para no cancelar el pedido pendiente del mes en curso.
4. Durante la pausa no se generan pedidos nuevos para ese socio.
5. El socio puede reanudar antes de que termine el plazo. En ese caso la suscripción vuelve a estar activa desde el primer día del mes siguiente.
6. Si el socio no reanuda y el plazo llega a su fin, la suscripción se reactiva sola, con el mismo plan que tenía.
7. Un socio solo puede tener una pausa vigente a la vez. Cuando termina o se reanuda, puede volver a pausar. No se guarda el historial de pausas anteriores.
8. El socio solo puede pausar y reanudar su propia suscripción. Su identidad sale siempre de la sesión, nunca de datos enviados por el cliente.
9. Si una operación no es válida, el sistema muestra un mensaje de error y no modifica la suscripción.

## Criterios de aceptación
1. Si un socio con suscripción activa pausa su suscripción, entonces su estado pasa a pausada y se muestra la fecha de reactivación.
2. Si pausa en el mes en curso, entonces su pedido de este mes no cambia.
3. Si un socio pausado entra al club, entonces ve el aviso de pausa y el botón de reanudar.
4. Si un socio pausado pulsa reanudar, entonces su suscripción vuelve a estar activa desde el mes siguiente.
5. Si llega la fecha de fin de la pausa, entonces la suscripción aparece activa con el mismo plan.
6. Si un socio ya pausado intenta pausar otra vez, entonces recibe un mensaje de error y la pausa existente no cambia.
7. Si un socio sin suscripción intenta pausar, entonces recibe un mensaje de error.
8. Si un socio con suscripción activa intenta reanudar, entonces recibe un mensaje de error y no cambia nada.
9. Si alguien sin sesión intenta pausar o reanudar, entonces recibe un mensaje de error y no cambia nada.
10. Si el socio envía un plazo distinto de 1, 2 o 3 meses (0, 4, negativo o texto), entonces recibe un mensaje de error y no cambia nada.

## Fuera de alcance
1. Cambio de plan, porque afecta a tarifas y hay que decidir cuándo se aplica el nuevo importe.
2. Cobros o devoluciones. El club todavía no gestiona pagos.
3. Avisos por email al pausar o reanudar. No hay verificación ni envío de correo.
4. Panel de administración para pausar a un socio en su nombre.
5. Pausas de más de 3 meses o indefinidas.
6. Impedir en la base de datos que se inserten a mano pedidos de un socio pausado. Se documenta en el README cómo evitarlo.