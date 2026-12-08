# LabControl --- Arquitectura del sistema

**Documento:** Arquitectura, justificación, componentes y diagramas\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026

## 1. Visión general

LabControl utiliza una arquitectura web distribuida basada en un API
Gateway y cuatro microservicios de dominio. El navegador se comunica con
el Gateway, que centraliza la entrada HTTP y dirige las solicitudes al
servicio correspondiente. Los servicios separan las responsabilidades de
autenticación, inventario, préstamos y auditoría.

La versión académica documentada ejecuta los servicios en contenedores
Docker y utiliza una instancia PostgreSQL persistente. Los servicios
escriben en sus tablas asignadas dentro de esa instancia. Esta decisión
simplifica el despliegue y la demostración; no representa una separación
física de bases de datos por microservicio.

## 2. Justificación de la arquitectura

Se selecciona una arquitectura de microservicios porque el dominio
contiene responsabilidades distinguibles y flujos que involucran
diferentes perfiles:

-   La autenticación y los permisos son transversales.
-   El inventario administra los activos y su disponibilidad.
-   El servicio de préstamos controla solicitudes y transiciones del
    préstamo.
-   La auditoría conserva evidencia de las operaciones.
-   El Gateway evita que el navegador tenga que conocer la dirección
    interna de cada servicio.

La contenerización permite iniciar el entorno de manera reproducible,
aislar procesos y reconstruir componentes. PostgreSQL proporciona
persistencia relacional para usuarios, activos, solicitudes y eventos.

### Ventajas

-   Separación de responsabilidades.
-   Menor acoplamiento entre la interfaz y los servicios internos.
-   Posibilidad de mantener o escalar componentes por separado.
-   Punto de entrada uniforme mediante el Gateway.
-   Despliegue reproducible con Docker Compose.

### Consideraciones y límites

-   La coordinación de una operación que atraviesa varios servicios
    requiere controlar fallos parciales.
-   La instancia PostgreSQL compartida es una simplificación académica.
-   Para producción conviene evolucionar hacia propiedad de datos por
    servicio, mensajería, idempotencia, compensaciones y observabilidad
    centralizada.

## 3. Componentes

  ------------------------------------------------------------------------
  Componente                                  Puerto Responsabilidad
  --------------------- ---------------------------- ---------------------
  Frontend web + API                            3000 Entregar la
  Gateway                                            aplicación web y
                                                     actuar como punto de
                                                     entrada/proxy de
                                                     `/api`.

  `auth-service`                                3001 Login, usuarios,
                                                     roles y
                                                     emisión/validación de
                                                     credenciales de
                                                     sesión.

  `inventory-service`                           3002 Catálogo,
                                                     disponibilidad y
                                                     estados de activos.

  `loan-service`                                3003 Solicitudes,
                                                     aprobación/rechazo,
                                                     entrega, devolución e
                                                     incidencias.

  `audit-service`                               3004 Registro y consulta
                                                     de eventos de
                                                     auditoría.

  PostgreSQL                            5432 interno Persistencia
                                                     relacional compartida
                                                     por los servicios en
                                                     esta versión.
  ------------------------------------------------------------------------

Los puertos de servicios y base de datos se consideran internos a la red
Docker, salvo que el archivo `docker-compose.yml` de la entrega publique
alguno adicional. El usuario final debe entrar por
`http://localhost:3000`.

## 4. Diagrama de contexto

``` mermaid
flowchart LR
    Alumno[Alumno]
    Docente[Docente]
    Encargado[Encargado]
    Admin[Administrador]
    Supervisor[Supervisor]
    Web[Aplicación web LabControl]
    Gateway[API Gateway]
    Alumno --> Web
    Docente --> Web
    Encargado --> Web
    Admin --> Web
    Supervisor --> Web
    Web --> Gateway
```

## 5. Diagrama de contenedores y servicios

``` mermaid
flowchart TB
    Browser[Navegador web]
    subgraph Docker[Entorno Docker Compose]
        GW[Frontend + API Gateway :3000]
        AUTH[auth-service :3001]
        INV[inventory-service :3002]
        LOAN[loan-service :3003]
        AUD[audit-service :3004]
        DB[(PostgreSQL :5432 interno)]
        GW --> AUTH
        GW --> INV
        GW --> LOAN
        GW --> AUD
        AUTH --> DB
        INV --> DB
        LOAN --> DB
        AUD --> DB
    end
    Browser -->|HTTP| GW
```

## 6. Diagrama del flujo de préstamo

``` mermaid
flowchart TD
    A[Alumno consulta catálogo] --> B{Activo disponible}
    B -- No --> C[Mostrar no disponible]
    B -- Sí --> D[Alumno crea solicitud]
    D --> E[Activo reservado]
    E --> F[Docente revisa solicitud]
    F --> G{Decisión}
    G -- Rechazar --> H[Solicitud REJECTED]
    H --> I[Liberar reserva según regla implementada]
    G -- Aprobar --> J[Solicitud APPROVED]
    J --> K[Encargado registra entrega]
    K --> L[Solicitud DELIVERED / activo LOANED]
    L --> M[Encargado recibe devolución]
    M --> N{Condición del activo}
    N -- Buen estado --> O[Solicitud RETURNED / activo AVAILABLE]
    N -- Dañado --> P[Solicitud RETURNED / activo DAMAGED]
    O --> Q[Registrar auditoría]
    P --> Q
```

## 7. Diagrama de despliegue

``` mermaid
flowchart TB
    User[Equipo del usuario]
    subgraph Host[Equipo anfitrión Linux / Windows / macOS]
        Docker[Docker Engine]
        Compose[Docker Compose]
        subgraph Network[Red interna Docker]
            GW[Gateway y frontend]
            A[Auth]
            I[Inventory]
            L[Loans]
            U[Audit]
            P[(PostgreSQL)]
        end
        Volume[(Volumen persistente PostgreSQL)]
        P --- Volume
        Docker --- Network
        Compose --- Docker
    end
    User -->|http://localhost:3000| GW
```

## 8. Comunicación y contratos

-   **Protocolo:** HTTP.
-   **Estilo de API:** REST.
-   **Formato de intercambio:** JSON.
-   **Autenticación:** token Bearer en rutas protegidas.
-   **Punto de acceso externo:** Gateway.
-   **Verificación operativa:** rutas de salud (`/health`) documentadas
    por servicio o Gateway.

Rutas principales documentadas desde el Gateway:

  ----------------------------------------------------------------------------
  Método                  Ruta                         Uso
  ----------------------- ---------------------------- -----------------------
  POST                    `/api/auth/login`            Iniciar sesión.

  GET                     `/api/auth/users`            Consultar usuarios
                                                       según permisos.

  POST                    `/api/auth/users`            Registrar usuario como
                                                       administrador.

  GET                     `/api/inventory/items`       Consultar activos.

  POST                    `/api/inventory/items`       Registrar activo con
                                                       rol autorizado.

  PATCH                   `/api/inventory/items/:id`   Actualizar activo.

  POST                    `/api/loans`                 Crear solicitud.

  GET                     `/api/loans`                 Consultar préstamos
                                                       según rol/propiedad.

  PATCH                   `/api/loans/:id/action`      Ejecutar aprobar,
                                                       rechazar, entregar o
                                                       devolver.

  GET / POST              `/api/loans/incidents`       Consultar o registrar
                                                       incidencias.

  GET                     `/api/audit/events`          Consultar auditoría.

  GET                     `/health`                    Verificar
                                                       disponibilidad del
                                                       Gateway.
  ----------------------------------------------------------------------------

Todas las rutas de negocio, salvo login y health checks, requieren
`Authorization: Bearer <token>`.

## 9. Persistencia y datos

PostgreSQL conserva los registros del sistema. Docker Compose utiliza un
volumen persistente para evitar que los datos dependan del ciclo de vida
del contenedor. La inicialización de tablas se documenta en
`db/init.sql`.

**Importante:** `docker compose down` detiene y elimina
contenedores/redes del proyecto, pero conserva normalmente el volumen.
`docker compose down -v` elimina también los volúmenes declarados y
puede borrar los datos; no debe utilizarse como comando rutinario.

## 10. Estructura de archivos conocida

``` text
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

## 11. Mejoras arquitectónicas futuras

1.  Separar la base de datos de cada microservicio para reforzar
    autonomía y propiedad de datos.
2.  Incorporar mensajería/eventos para desacoplar auditoría y
    notificaciones.
3.  Implementar idempotencia, reintentos controlados y compensaciones
    para flujos distribuidos.
4.  Agregar pruebas automatizadas de contrato e integración.
5.  Añadir métricas, trazas distribuidas y centralización de logs.
6.  Incorporar HTTPS, gestión segura de secretos, backups automáticos y
    restauración probada.
