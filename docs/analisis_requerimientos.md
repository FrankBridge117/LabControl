# LabControl — Análisis y especificación inicial

## Descripción formal del problema

La institución carece de un mecanismo centralizado y verificable para administrar los recursos de sus laboratorios. El control disperso de computadoras, impresoras, proyectores, cables HDMI/VGA, extensiones de seis metros, routers y herramientas dificulta conocer la ubicación, disponibilidad, condición y persona responsable de cada activo. La situación ha ocasionado pérdidas, reposiciones y gastos adicionales, además de dificultar la identificación de responsabilidades cuando un recurso no es devuelto.

LabControl propone una plataforma web con inventario individualizado, solicitudes sujetas a autorización docente, registro de entrega y devolución por personal encargado, reporte de incidencias y bitácora de auditoría.

## Objetivo general

Desarrollar un sistema web basado en microservicios que centralice la administración del inventario y controle el ciclo de préstamo de recursos universitarios, fortaleciendo la trazabilidad, la rendición de cuentas y la disponibilidad de los equipos.

## Objetivos específicos

1. Digitalizar el catálogo de equipos y materiales.
2. Identificar cada activo con un código único y ubicación.
3. Mostrar disponibilidad y condición actual.
4. Permitir solicitudes de préstamo por parte de alumnos.
5. Habilitar autorización o rechazo por docentes.
6. Registrar entrega y devolución por encargados.
7. Bloquear equipos dañados, extraviados o en mantenimiento.
8. Mantener historial de responsables, fechas y cambios de estado.
9. Administrar cuentas y permisos por rol.
10. Producir reportes de inventario y préstamos.

## Alcance inicial

Incluye autenticación, roles, usuarios, catálogo, disponibilidad, solicitudes, autorización, entrega, devolución, incidencias, historial y reportes CSV. Se excluyen en esta primera entrega integraciones con sistemas escolares, RFID, lectores QR, correo institucional y aplicaciones móviles nativas.

## Actores

- Alumno: consulta recursos, crea solicitudes y consulta sus préstamos.
- Docente: autoriza o rechaza solicitudes pendientes.
- Encargado: registra entrega/devolución, inspecciona y reporta incidencias.
- Administrador: administra usuarios e inventario y supervisa operaciones.
- Supervisor: consulta indicadores, historial e incidencias sin modificar operaciones.

## Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-01 | Autenticar usuarios y cerrar sesión. |
| RF-02 | Aplicar permisos según rol. |
| RF-03 | Registrar y consultar usuarios. |
| RF-04 | Registrar, consultar y actualizar equipos. |
| RF-05 | Mantener un código único por activo. |
| RF-06 | Consultar disponibilidad por búsqueda y estado. |
| RF-07 | Crear solicitudes con motivo y fecha de devolución. |
| RF-08 | Autorizar o rechazar solicitudes como docente. |
| RF-09 | Registrar entrega y condición inicial. |
| RF-10 | Registrar devolución y condición recibida. |
| RF-11 | Registrar incidencias y bloquear recursos no utilizables. |
| RF-12 | Consultar historial de operaciones. |
| RF-13 | Consultar reportes y exportar CSV. |
| RF-14 | Registrar actor, fecha, acción y entidad en auditoría. |

## Requerimientos no funcionales

- Seguridad: contraseñas con hash, JWT y autorización por rol.
- Integridad: códigos únicos y estados restringidos en base de datos.
- Rendimiento: consultas indexables y paginación como mejora posterior.
- Usabilidad: diseño adaptable y mensajes de error comprensibles.
- Mantenibilidad: servicios desplegables de forma independiente.
- Disponibilidad: reinicio automático de contenedores y health checks.
- Trazabilidad: bitácora persistente de operaciones relevantes.
- Recuperación: volumen persistente de PostgreSQL y respaldos programados.
- Compatibilidad: navegadores actuales y despliegue en Linux mediante Docker.

## Reglas de negocio

1. Cada usuario opera con una cuenta individual.
2. Solo alumnos pueden crear solicitudes.
3. Solo docentes pueden autorizar o rechazar solicitudes.
4. Un recurso disponible se reserva al recibir una solicitud válida para evitar doble asignación.
5. Un recurso reservado no puede ser solicitado por otra persona.
6. Solo solicitudes autorizadas pueden pasar a entrega.
7. Solo personal encargado o administrador registra entrega y devolución.
8. La devolución requiere registrar condición física.
9. Un recurso dañado, extraviado o en mantenimiento no está disponible.
10. La devolución en buen estado libera el recurso.
11. La devolución con daño mantiene el recurso bloqueado como dañado.
12. Los movimientos históricos no se eliminan al actualizar un activo.
13. Un alumno solo consulta sus propias solicitudes.
14. Las operaciones administrativas requieren rol autorizado.

## Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Caída de un servicio | Operación temporalmente no disponible | Gateway con respuesta 503, logs y reinicio de contenedores |
| Pérdida de datos | Historial/inventario incompleto | Backups y pruebas de restauración |
| Doble préstamo | Conflicto de asignación | Reserva condicional del activo en base de datos |
| Acceso indebido | Alteración de datos | JWT, roles, contraseñas cifradas y secretos robustos |
| Error de captura | Datos incorrectos | Validaciones y mensajes claros |
| Falla a mitad de un flujo distribuido | Estados desincronizados | Compensaciones, idempotencia y mensajería como mejora de producción |
| Credenciales compartidas | Suplantación | Cuentas individuales y cambio de contraseñas |
| Inventario desactualizado | Decisiones erróneas | Inventarios físicos periódicos y conciliación |

## Criterios de aceptación de la primera versión

- Los perfiles de demostración pueden iniciar sesión.
- El alumno crea una solicitud y el recurso deja de aparecer disponible.
- El docente puede aprobar o rechazar la solicitud.
- El encargado entrega solo solicitudes aprobadas.
- El encargado recibe el equipo y registra su condición.
- Una devolución dañada bloquea el recurso.
- El sistema registra eventos relevantes y permite consultar la bitácora según permisos.
- El administrador registra usuarios y activos.
