# Spec: pausa de suscripción

## Contexto 
Un plan de suscripción  permite al socio seleccionar los cafés a recibir cada mes. Actualmente no se posee la opción de suspender la suscripción por lo que nuestro cliente nos solicita implementarlo para no perder a los socios activos. Asimismo, también nos plantean la opción de que puedan modificar el plan que tienen por uno de más cafés.

 ## Objetivo 
Permitir al socio la posibilidad de pausar la suscripción sin darse de baja.

## Requisitos
1. Socios son suscripción activa pueden pausarla sin darse de baja;
2. Que el socio elija entre 1 a 3 meses el plazo de pausa de la suscripción;
3. La pausa comienza el primer día del pedido de pausa de la suscripción para evitar cancelaciones de pedidos pendientes;
4. Durante la pausa no se generan nuevos pedidos;
5. El socio puede reanudar la suscripción en antes de finalizar el plazo, la misma ocurrirá el primer día del mes siguiente.
6. Si el socio no reanuda y el plazo de suspensión llega a su fin, la suscripción se reanuda en las mismas condiciones que tenía;
7. Un socio puede tener en su historial una sola pausa de suscripción;
8. El socio solo puede pausar y reanudar su propia suscripción desde su cuenta de usuario;

## Criterios de aceptación 
1. Si la suscripción es pausada por el socio, su estado pasa a pausada identificando la fecha de reactivación.
2. Si pausa en el mes en curso, entonces su pedido de este mes no cambia.
3. Si un socio pausado ingresa a su usuario, ve el aviso de pausa y el botón de reanudar.
4. Si un socio pausado selecciona reanudar, su suscripción vuelve a estar activa desde el mes siguiente.
5. Si finaliza la fecha de pausa, entonces la suscripción aparece activa con el mismo plan.
6. Si un socio ya pausado intenta pausar otra vez, entonces recibe un error y la pausa existente no cambia.
7. Si un socio sin suscripción intenta pausar, entonces recibe un error.
8. Si un socio con suscripción activa intenta reanudar, entonces recibe un error.

## Fuera de alcance 
1. Cambio de plan, porque afecta a tarifas y hay que decidir cuándo se aplica el nuevo importe.
2. Cobros o devoluciones. El club todavía no gestiona pagos.
3. Avisos por email al pausar o reanudar. No hay verificación ni envío de correo.
4. Panel de administración para pausar a un socio en su nombre.
5. Pausas de más de 3 meses o indefinidas.