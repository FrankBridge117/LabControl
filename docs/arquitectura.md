# Arquitectura técnica de LabControl

## Vista lógica

```text
Navegador
   |
   v
API Gateway + frontend (3000)
   |---------- auth-service (3001)
   |---------- inventory-service (3002)
   |---------- loan-service (3003) ----> inventory-service
   |                                \--> audit-service
   |---------- audit-service (3004)
                  |
                  v
             PostgreSQL
```

Cada servicio corre en su propio contenedor y proceso Node.js. El Gateway es el único punto de entrada público. Los servicios usan API REST/JSON y JWT; las llamadas internas de reserva y cambio de estado usan una clave compartida entre contenedores.

## Responsabilidad y propiedad lógica

- Auth: tabla `users`.
- Inventory: tabla `items`.
- Loans: tablas `loans` e `incidents`.
- Audit: tabla `events`.

Para simplificar la instalación académica, los servicios comparten una instancia y base PostgreSQL, pero mantienen propiedad lógica de sus tablas. En un despliegue institucional se recomienda evolucionar a bases de datos separadas por servicio y publicar eventos mediante un broker.

## Flujo de préstamo

`AVAILABLE -> RESERVED -> APPROVED -> LOANED -> AVAILABLE`

La solicitud reserva el activo inmediatamente para evitar que dos alumnos lo soliciten al mismo tiempo. Si el docente rechaza, el servicio de préstamos libera la reserva. Si se devuelve con daño, el estado final es `DAMAGED` en lugar de `AVAILABLE`.

Los estados de solicitud son independientes de los estados del activo. Por ejemplo, una solicitud rechazada queda `REJECTED`, mientras el activo vuelve a `AVAILABLE`.

## Seguridad y operación

- Contraseñas almacenadas mediante bcrypt.
- JWT con expiración de ocho horas.
- Middleware de autorización por rol.
- Validaciones en backend además de validaciones de interfaz.
- La clave interna de servicios no se expone al navegador.
- Variables sensibles configurables mediante `.env`.
- Volumen Docker para persistencia de PostgreSQL.

## Limitaciones conocidas de la versión académica

El flujo distribuido usa llamadas REST secuenciales; aún no implementa un broker, outbox, idempotencia completa ni una saga durable. Los servicios comparten una instancia PostgreSQL. Antes de producción deben incorporarse pruebas automatizadas, backups, HTTPS, política CORS, rate limiting, gestión de secretos y revisión de privacidad.
