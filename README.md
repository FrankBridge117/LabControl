# LabControl — Sistema de inventario y préstamo universitario

Aplicación web funcional de demostración con frontend web, API Gateway y cuatro microservicios Node.js: autenticación, inventario, préstamos y auditoría. PostgreSQL conserva los datos y Docker Compose levanta el entorno completo.

## 1. Requisitos

- Linux (Debian/Ubuntu/KDE Plasma funciona), Windows o macOS.
- Docker Engine y Docker Compose v2 (`docker compose`).
- Navegador moderno.
- Para pruebas manuales: Postman (opcional).

No necesitas instalar Node.js ni PostgreSQL en el equipo anfitrión: se ejecutan en contenedores.

## 2. Arranque rápido en Linux

Descomprime `LabControl.zip`, abre una terminal dentro de la carpeta `LabControl` y ejecuta:

```bash
cp .env.example .env
nano .env
# Define DB_PASSWORD y JWT_SECRET con valores largos y únicos (solo letras y números).
docker compose config
docker compose up -d --build
docker compose ps
```

Abre en el navegador:

```text
http://localhost:3000
```

Para comprobar que Gateway y los cuatro microservicios respondan:

```bash
curl -i http://localhost:3000/health
```

La respuesta debe indicar `"status":"ok"` y `"ok":true` para auth, inventory, loans y audit. Si devuelve `503`, la respuesta identifica el microservicio que no está disponible.

Para ver los registros:

```bash
docker compose logs --tail=150
docker compose logs -f loan-service gateway
```

Para reconstruir la aplicación después de actualizar el código, conservando la base de datos:

```bash
docker compose down
docker compose up -d --build --force-recreate
docker compose ps
curl -i http://localhost:3000/health
```

**No ejecutes `docker compose down -v` para una actualización normal:** esa opción borra el volumen de PostgreSQL y todos los préstamos, usuarios y movimientos guardados.

Para detener sin borrar la base de datos:

```bash
docker compose down
```

Para reiniciar desde cero (ELIMINA los datos guardados):

```bash
docker compose down -v
docker compose up -d --build
```

La primera inicialización puede tardar un poco mientras PostgreSQL crea las tablas y se cargan los datos iniciales. El Gateway espera a que los microservicios superen sus healthchecks antes de aceptar tráfico. Los servicios reintentan la conexión a PostgreSQL durante el arranque.

## 3. Cuentas de demostración

Todas las cuentas precargadas tienen esta contraseña inicial:

```text
LabControl2026!
```

| Perfil | Usuario |
|---|---|
| Alumno Francisco | 2023211850 |
| Alumna Abril | 2023211950 |
| Alumno Luis Fernando | 2023211308 |
| Alumno Daen | 2023211576 |
| Alumno Pedro Jair | 2023211504 |
| Docente Rogelio Reyes | rogelio.reyes |
| Docente Sthefany Villarreal | sthefany.villarreal |
| Docente José de Jesús Olivera | jose.olivera |
| Docente Cinthia Jiménez | cinthia.jimenez |
| Docente Juan Carlos Martínez | juan.martinez |
| Docente Maribel Arriaga | maribel.arriaga |
| Encargado | encargado |
| Administrador | admin |
| Supervisor | supervisor |

**Seguridad:** son credenciales exclusivamente para pruebas locales. Cámbialas y configura secretos fuertes antes de usar datos reales o publicar el sistema. El proyecto incluye el alta de usuarios con contraseña cifrada mediante bcrypt.

## 4. Flujo de préstamo

1. El alumno inicia sesión y consulta el catálogo.
2. Selecciona un equipo disponible, explica el motivo y fija la fecha prevista de devolución.
3. El sistema reserva el equipo para evitar solicitudes simultáneas del mismo recurso.
4. Un docente inicia sesión y autoriza o rechaza la solicitud.
5. El encargado registra la entrega y la condición inicial.
6. Al regresar el recurso, el encargado registra la devolución y su condición.
7. Si se devuelve dañado, el recurso pasa a estado `DAMAGED`; si está en buen estado vuelve a `AVAILABLE`.
8. Las acciones relevantes se registran en auditoría.

Estados principales de equipo: `AVAILABLE`, `RESERVED`, `LOANED`, `DAMAGED`, `MAINTENANCE`, `LOST`.

Estados de solicitud: `REQUESTED`, `APPROVED`, `REJECTED`, `DELIVERED`, `RETURNED`.

## 5. Microservicios y puertos internos

| Servicio | Puerto | Responsabilidad |
|---|---:|---|
| API Gateway + frontend | 3000 | Entrada web y proxy `/api` |
| auth-service | 3001 | Inicio de sesión, usuarios, roles |
| inventory-service | 3002 | Catálogo, disponibilidad y estados |
| loan-service | 3003 | Solicitudes, autorización, entrega, devolución e incidencias |
| audit-service | 3004 | Bitácora de eventos |
| PostgreSQL | 5432 interno | Persistencia |

El navegador se comunica únicamente con el Gateway. El enrutamiento del Gateway reconstruye explícitamente la ruta `/loans` que Express elimina al montar el proxy `/api/loans`; esto evita que `GET /api/loans` y las acciones sobre préstamos terminen en una ruta raíz inexistente. Los servicios de dominio tienen contenedores y procesos independientes. En esta versión académica, los servicios comparten una instancia PostgreSQL y cada servicio escribe sus propias tablas; para una implantación institucional se recomienda separar bases de datos por servicio, añadir mensajería/eventos y formalizar compensaciones de la saga de préstamo.

## 6. API REST

Todas las rutas de negocio, salvo el login y health checks, requieren:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

Rutas principales desde el Gateway:

- `POST /api/auth/login`
- `GET /api/auth/users` (administrador/supervisor)
- `POST /api/auth/users` (administrador)
- `GET /api/inventory/items`
- `POST /api/inventory/items` (administrador/encargado)
- `PATCH /api/inventory/items/:id`
- `POST /api/loans`
- `GET /api/loans`
- `PATCH /api/loans/:id/action` con `approve`, `reject`, `deliver` o `return`
- `GET /api/loans/incidents`
- `POST /api/loans/incidents`
- `GET /api/audit/events`
- `GET /health`

Ejemplo de login en Postman:

```json
{
  "username": "2023211850",
  "password": "LabControl2026!"
}
```

Ejemplo de solicitud:

```json
{
  "item_id": 1,
  "due_at": "2027-01-20",
  "purpose": "Práctica de redes del laboratorio"
}
```

Ejemplo de aprobación:

```json
{
  "action": "approve",
  "note": "Autorizado para la práctica"
}
```

## 7. Pruebas recomendadas

- Iniciar sesión con un alumno y solicitar un equipo disponible.
- Intentar solicitar el mismo equipo desde otro alumno: debe rechazarse por no disponibilidad.
- Iniciar sesión como docente y autorizar o rechazar la solicitud.
- Iniciar sesión como encargado y registrar entrega y devolución.
- Devolver el equipo con condición `Dañado` y comprobar que ya no aparezca disponible.
- Probar que un alumno no puede acceder a rutas administrativas.
- Registrar un equipo con código duplicado y comprobar el mensaje de validación.
- Revisar la bitácora como administrador o supervisor.

Se incluye `postman/LabControl.postman_collection.json` con peticiones base para comenzar las pruebas.

## 8. Consideraciones y siguientes mejoras para producción

- Sustituir contraseñas demo y secretos por secretos aleatorios robustos.
- Añadir HTTPS, política CORS explícita, limitación de intentos y recuperación de contraseña.
- Configurar backups automáticos y restauraciones probadas.
- Implementar notificaciones por correo o en tiempo real.
- Añadir asignación de docentes por materia/grupo y política institucional de vencimientos.
- Incorporar códigos QR para identificar activos físicos.
- Implementar control transaccional distribuido/idempotencia y compensación robusta si un servicio cae a mitad del flujo.
- Añadir pruebas automatizadas unitarias, integración y carga.
- Definir retención de auditoría, privacidad y responsables de datos.
- Revisar los títulos, matrícula, carrera, nombres y usuarios con la institución antes de la puesta en marcha.

## 9. Estructura del proyecto

```text
LabControl/
├── docker-compose.yml
├── Dockerfile
├── gateway.js
├── package.json
├── db/
│   └── init.sql
├── services/
│   └── service.js
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── logo.png
│   └── campus.jpg
└── postman/
    └── LabControl.postman_collection.json
```
