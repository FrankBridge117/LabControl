# LabControl --- Análisis del problema

**Documento:** Análisis del problema, requerimientos, reglas de negocio
y alcance\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026

## 1. Descripción del problema

La administración de los recursos de los laboratorios universitarios
requiere conocer qué activos existen, dónde se encuentran, en qué
condición están, si pueden prestarse y quién es responsable de ellos.
Cuando el control se realiza mediante registros dispersos o
procedimientos manuales, resulta difícil mantener información
actualizada, identificar responsables, prevenir préstamos simultáneos y
reconstruir lo ocurrido ante una pérdida o daño.

El problema afecta tanto a recursos de alto valor ---por ejemplo,
computadoras, impresoras, proyectores y routers--- como a materiales y
accesorios ---cables, extensiones y herramientas---. La falta de
trazabilidad puede generar pérdidas, reposiciones, gastos adicionales y
conflictos sobre la devolución de los recursos.

**LabControl** propone centralizar el inventario y formalizar el ciclo
de préstamo mediante una aplicación web con autenticación, permisos por
rol, solicitudes, autorización docente, registro de entrega y
devolución, incidencias e historial auditable.

## 2. Objetivo general

Desarrollar un sistema web basado en microservicios que centralice la
administración del inventario y controle el ciclo de préstamo de
recursos universitarios, fortaleciendo la trazabilidad, la rendición de
cuentas y la disponibilidad de los equipos.

## 3. Requerimientos funcionales

  -----------------------------------------------------------------------
  ID                      Requerimiento           Resultado esperado
  ----------------------- ----------------------- -----------------------
  RF-01                   Autenticación y cierre  El usuario accede con
                          de sesión.              credenciales válidas y
                                                  puede finalizar su
                                                  sesión.

  RF-02                   Autorización basada en  Las funciones y rutas
                          roles.                  se restringen según el
                                                  perfil.

  RF-03                   Gestión de usuarios.    El administrador
                                                  registra y consulta
                                                  cuentas.

  RF-04                   Gestión de activos.     Se registran, consultan
                                                  y actualizan equipos y
                                                  materiales.

  RF-05                   Identificador único.    Cada activo conserva un
                                                  código único que evita
                                                  duplicados.

  RF-06                   Consulta de             El usuario filtra o
                          disponibilidad.         busca activos y conoce
                                                  su estado actual.

  RF-07                   Solicitud de préstamo.  El alumno indica
                                                  activo, motivo y fecha
                                                  prevista de devolución.

  RF-08                   Autorización docente.   El docente aprueba o
                                                  rechaza solicitudes
                                                  pendientes.

  RF-09                   Registro de entrega.    El encargado registra
                                                  fecha y condición
                                                  inicial del activo.

  RF-10                   Registro de devolución. El encargado registra
                                                  recepción y condición
                                                  final.

  RF-11                   Incidencias y bloqueo.  Se registran daños,
                                                  extravíos o
                                                  mantenimiento y se
                                                  bloquea el activo.

  RF-12                   Historial.              Se conserva el
                                                  historial de
                                                  movimientos y
                                                  responsables.

  RF-13                   Reportes.               Se consultan reportes y
                                                  se permite exportar
                                                  información CSV.

  RF-14                   Auditoría.              Se registran actor,
                                                  fecha, acción y entidad
                                                  en eventos relevantes.
  -----------------------------------------------------------------------

## 4. Requerimientos no funcionales

-   **Seguridad:** contraseñas almacenadas con hash, autenticación
    basada en token y autorización por rol.
-   **Integridad:** identificadores únicos y transiciones de estado
    controladas.
-   **Usabilidad:** interfaz clara, adaptable y con mensajes de error
    comprensibles.
-   **Mantenibilidad:** responsabilidades separadas en servicios
    independientes.
-   **Disponibilidad:** contenedores con políticas de reinicio y
    verificaciones de salud.
-   **Trazabilidad:** bitácora persistente de operaciones relevantes.
-   **Recuperación:** persistencia de PostgreSQL mediante volumen y
    respaldos periódicos.
-   **Compatibilidad:** navegador moderno y despliegue en Linux, Windows
    o macOS mediante Docker.
-   **Rendimiento:** consultas eficientes; paginación e índices
    adicionales pueden incorporarse según el volumen real.

## 5. Reglas de negocio

1.  Cada persona utiliza una cuenta individual.
2.  Solo los alumnos pueden crear solicitudes de préstamo.
3.  Solo los docentes pueden aprobar o rechazar solicitudes.
4.  La solicitud válida de un activo disponible debe reservarlo para
    evitar asignaciones simultáneas.
5.  Un activo reservado no puede ser solicitado por otra persona.
6.  Solo una solicitud aprobada puede avanzar al proceso de entrega.
7.  El encargado o administrador registra la entrega y devolución.
8.  La entrega registra la condición inicial del recurso.
9.  La devolución registra la condición en que se recibe el recurso.
10. Un activo dañado, extraviado o en mantenimiento no se considera
    disponible.
11. Si se devuelve en buen estado, el activo puede regresar a
    `AVAILABLE`.
12. Si se devuelve dañado, permanece bloqueado en `DAMAGED` hasta su
    revisión.
13. Los movimientos históricos no deben eliminarse al actualizar la
    ficha del activo.
14. Un alumno únicamente consulta sus propias solicitudes y préstamos.
15. Las operaciones administrativas requieren un rol autorizado y deben
    quedar auditadas.
16. Las transiciones no válidas deben rechazarse; por ejemplo, no se
    entrega una solicitud rechazada.

## 6. Estados del proceso

### 6.1 Estados de los activos

  -----------------------------------------------------------------------
  Estado                              Significado
  ----------------------------------- -----------------------------------
  `AVAILABLE`                         Disponible para solicitarse.

  `RESERVED`                          Asociado a una solicitud pendiente
                                      o en proceso de autorización.

  `LOANED`                            Entregado y actualmente en
                                      préstamo.

  `DAMAGED`                           Presenta daño y no puede prestarse.

  `MAINTENANCE`                       En revisión o mantenimiento.

  `LOST`                              Reportado como extraviado; no
                                      disponible.
  -----------------------------------------------------------------------

### 6.2 Estados de las solicitudes

  Estado        Significado
  ------------- ----------------------------------------------------
  `REQUESTED`   Solicitud creada y pendiente de decisión.
  `APPROVED`    Autorizada por un docente.
  `REJECTED`    Rechazada por un docente.
  `DELIVERED`   El activo fue entregado al solicitante.
  `RETURNED`    El activo fue recibido y la devolución registrada.

## 7. Alcance

### Incluido en la primera versión

-   Inicio y cierre de sesión.
-   Gestión de roles: alumno, docente, encargado, administrador y
    supervisor.
-   Gestión y consulta de usuarios.
-   Catálogo de activos, códigos y disponibilidad.
-   Creación y seguimiento de solicitudes.
-   Aprobación y rechazo por docentes.
-   Registro de entrega y devolución.
-   Registro de incidencias.
-   Historial y auditoría.
-   Reportes y exportación CSV.
-   Interfaz web, API Gateway y microservicios.
-   Despliegue local mediante Docker Compose y PostgreSQL.

### Fuera del alcance inicial

-   Integración automática con sistemas escolares institucionales.
-   Lectores RFID o QR y control físico automatizado.
-   Aplicación móvil nativa.
-   Notificaciones por correo institucional o mensajería externa.
-   Firma electrónica de responsivas.
-   Integración con sistemas de compras, contabilidad o patrimonio.
-   Alta disponibilidad multi-servidor y despliegue productivo
    institucional.
-   Orquestación avanzada de transacciones distribuidas.

Estas funciones pueden considerarse para versiones posteriores, pero no
deben presentarse como capacidades ya implementadas.

## 8. Riesgos y mitigaciones

  -----------------------------------------------------------------------
  Riesgo                  Impacto                 Mitigación
  ----------------------- ----------------------- -----------------------
  Caída de un             Parte del sistema deja  Health checks, logs,
  microservicio           de responder.           reinicio de
                                                  contenedores y
                                                  respuesta controlada
                                                  del Gateway.

  Pérdida de datos        Inventario o historial  Volumen persistente,
                          incompleto.             respaldos y pruebas de
                                                  restauración.

  Doble préstamo          Dos usuarios creen      Reserva condicional y
                          tener asignado el mismo validación de estado en
                          activo.                 backend/base de datos.

  Acceso indebido         Consulta o modificación JWT, roles, validación
                          no autorizada.          de propiedad y secretos
                                                  robustos.

  Error de captura        Información             Validaciones de
                          inconsistente.          frontend y backend.

  Fallo durante un flujo  Estados parciales.      Registro de errores,
  entre servicios                                 operaciones
                                                  idempotentes y
                                                  compensaciones como
                                                  mejora técnica.

  Credenciales            Pérdida de trazabilidad Cuentas personales y
  compartidas             individual.             cambio de contraseñas
                                                  demo.
  -----------------------------------------------------------------------

## 9. Criterios de aceptación

-   Los cinco perfiles pueden iniciar sesión con cuentas válidas.
-   El alumno crea una solicitud de un activo disponible.
-   El activo deja de estar disponible para solicitudes simultáneas.
-   El docente puede aprobar o rechazar la solicitud.
-   El encargado solo entrega solicitudes aprobadas.
-   La devolución exige registrar la condición del activo.
-   Una devolución dañada bloquea el activo.
-   El alumno no puede consultar solicitudes de otros alumnos.
-   Las operaciones relevantes aparecen en la bitácora.
-   El administrador puede gestionar usuarios y activos.
-   El supervisor puede consultar información autorizada sin
    modificarla.

## 10. Supuestos y limitaciones

Este documento describe la versión académica documentada de LabControl:
frontend web, Gateway, cuatro microservicios Node.js, PostgreSQL y
Docker Compose. La instalación y las rutas deben verificarse contra los
archivos de la versión concreta que se despliegue. La disponibilidad de
una función en la interfaz no constituye por sí sola evidencia de que
esté habilitada en backend.
