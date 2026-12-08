# LabControl --- Plan de actuación

**Documento:** Tareas, dependencias, archivos y criterios de aceptación\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026

## 1. Objetivo del plan

Organizar el trabajo necesario para implementar, integrar, validar y
documentar LabControl. Las tareas se ordenan por dependencias para que
cada etapa entregue una base verificable a la siguiente.

## 2. Fases y tareas

  -----------------------------------------------------------------------------------------------------------------------------------------------
  ID          Fase / tarea      Actividades       Dependencias   Archivos principales                           Criterio de aceptación
  ----------- ----------------- ----------------- -------------- ---------------------------------------------- ---------------------------------
  T-01        Análisis del      Definir actores,  Ninguna        `analisis_requerimientos.md`                   Requerimientos identificados y
              problema          necesidades,                                                                    reglas de negocio revisadas.
                                requerimientos,                                                                 
                                reglas y alcance.                                                               

  T-02        Diseño de         Definir Gateway,  T-01           `docker-compose.yml`, `gateway.js`,            Componentes y responsabilidades
              arquitectura      servicios,                       documentación de arquitectura                  claramente delimitados.
                                comunicación,                                                                   
                                persistencia y                                                                  
                                despliegue.                                                                     

  T-03        Modelo de datos   Definir           T-01, T-02     `db/init.sql`                                  Tablas inicializan correctamente
                                entidades,                                                                      y se aplican restricciones de
                                relaciones,                                                                     integridad.
                                restricciones y                                                                 
                                estados.                                                                        

  T-04        Autenticación y   Implementar       T-03           `services/service.js`, configuración de auth y Los cinco roles acceden y las
              roles             login, hash de                   `public/app.js`                                operaciones no autorizadas se
                                contraseñas,                                                                    rechazan.
                                tokens y                                                                        
                                permisos.                                                                       

  T-05        Inventario        Crear consulta,   T-03, T-04     `services/service.js`, `public/app.js`,        No se aceptan códigos duplicados
                                alta,                            `db/init.sql`                                  y los estados se reflejan
                                actualización,                                                                  correctamente.
                                búsqueda y                                                                      
                                control de                                                                      
                                disponibilidad.                                                                 

  T-06        Solicitudes y     Implementar       T-04, T-05     `services/service.js`, `public/app.js`         El flujo respeta el orden y no
              préstamos         creación,                                                                       permite entregar solicitudes no
                                autorización,                                                                   aprobadas.
                                rechazo, entrega                                                                
                                y devolución.                                                                   

  T-07        Incidencias       Registrar daños,  T-05, T-06     `services/service.js`, `public/app.js`         Un activo no utilizable queda
                                extravíos y                                                                     bloqueado para nuevos préstamos.
                                mantenimiento.                                                                  

  T-08        Auditoría         Registrar actor,  T-04 a T-07    `services/service.js`, `db/init.sql`           Las operaciones relevantes dejan
                                fecha, acción y                                                                 eventos consultables por roles
                                entidad.                                                                        autorizados.

  T-09        Interfaz web      Implementar       T-04 a T-08    `public/index.html`, `public/styles.css`,      Cada perfil visualiza sus
                                navegación por                   `public/app.js`                                funciones y recibe mensajes
                                rol, formularios,                                                               claros.
                                estados y                                                                       
                                errores.                                                                        

  T-10        Contenerización   Construir         T-02 a T-09    `Dockerfile`, `docker-compose.yml`,            `docker compose config --quiet` y
                                imágenes, definir                `.env.example`                                 `docker compose up -d --build`
                                red, variables,                                                                 terminan correctamente.
                                dependencias,                                                                   
                                health checks y                                                                 
                                volumen.                                                                        

  T-11        Pruebas de        Probar APIs y el  T-10           `postman/LabControl.postman_collection.json`   Los casos críticos se ejecutan
              integración       ciclo completo                                                                  sin errores y las restricciones
                                con perfiles                                                                    se cumplen.
                                distintos.                                                                      

  T-12        Documentación y   Preparar          T-01 a T-11    `README.md`, documentos `.md`                  Otra persona puede instalar,
              entrega           manuales,                                                                       iniciar y probar el sistema
                                diagramas, matriz                                                               siguiendo la documentación.
                                de permisos y                                                                   
                                evidencias.                                                                     
  -----------------------------------------------------------------------------------------------------------------------------------------------

## 3. Dependencias principales

``` mermaid
flowchart TD
    A[Análisis y requerimientos] --> B[Arquitectura]
    A --> C[Modelo de datos]
    B --> D[Autenticación y roles]
    C --> D
    D --> E[Inventario]
    E --> F[Solicitudes y préstamos]
    F --> G[Incidencias]
    D --> H[Auditoría]
    F --> H
    G --> H
    E --> I[Interfaz web]
    F --> I
    H --> I
    I --> J[Docker Compose e integración]
    J --> K[Pruebas]
    K --> L[Documentación y entrega]
```

## 4. Archivos y responsabilidad

  ----------------------------------------------------------------------------------
  Archivo o carpeta                              Responsabilidad
  ---------------------------------------------- -----------------------------------
  `docker-compose.yml`                           Define los servicios, red,
                                                 dependencias, variables, puertos,
                                                 health checks y volumen
                                                 persistente.

  `Dockerfile`                                   Define cómo construir la imagen de
                                                 la aplicación.

  `package.json`                                 Declara metadatos, scripts y
                                                 dependencias Node.js.

  `gateway.js`                                   Sirve la interfaz y enruta
                                                 solicitudes hacia los
                                                 microservicios.

  `services/service.js`                          Implementa la lógica compartida o
                                                 los endpoints de los servicios,
                                                 según la organización de esta
                                                 versión.

  `db/init.sql`                                  Inicializa el esquema y los datos
                                                 base de PostgreSQL.

  `public/index.html`                            Estructura de la interfaz.

  `public/styles.css`                            Estilos y adaptación visual.

  `public/app.js`                                Navegación, formularios,
                                                 interacción y consumo de la API.

  `postman/LabControl.postman_collection.json`   Peticiones de prueba para la API.

  `.env.example`                                 Plantilla de variables necesarias
                                                 para ejecutar el entorno.

  `README.md`                                    Descripción y guía rápida del
                                                 proyecto.
  ----------------------------------------------------------------------------------

## 5. Plan de pruebas y criterios de aceptación

  -----------------------------------------------------------------------
  Prueba                  Procedimiento           Resultado esperado
  ----------------------- ----------------------- -----------------------
  CP-01 Login             Iniciar sesión con cada Acceso correcto y menú
                          perfil de demostración. correspondiente al rol.

  CP-02 Acceso denegado   Intentar una operación  Backend responde con
                          administrativa como     acceso denegado.
                          alumno.                 

  CP-03 Solicitud         Solicitar un activo     Se crea la solicitud y
                          disponible como alumno. se actualiza la
                                                  disponibilidad.

  CP-04 Doble solicitud   Otro alumno intenta     La operación se
                          solicitar el mismo      rechaza.
                          activo reservado.       

  CP-05 Aprobación        Docente aprueba una     Estado cambia a
                          solicitud pendiente.    `APPROVED`.

  CP-06 Rechazo           Docente rechaza una     Estado cambia a
                          solicitud pendiente.    `REJECTED` y se
                                                  gestiona la reserva
                                                  según la regla
                                                  implementada.

  CP-07 Entrega           Encargado intenta       Se registra entrega y
                          entregar una solicitud  activo pasa a `LOANED`.
                          aprobada.               

  CP-08 Devolución normal Encargado registra      Préstamo queda
                          devolución en buen      `RETURNED` y activo
                          estado.                 puede quedar
                                                  `AVAILABLE`.

  CP-09 Devolución dañada Encargado registra      Activo queda `DAMAGED`
                          condición dañada.       y no se ofrece como
                                                  disponible.

  CP-10 Auditoría         Consultar eventos       Se observan actor,
                          después de operaciones. fecha, acción y
                                                  entidad.

  CP-11 Persistencia      Reiniciar contenedores  Los datos continúan
                          sin eliminar volumen.   disponibles.

  CP-12 Instalación       Seguir el manual en un  Servicios inician y la
                          equipo limpio con       web abre en el puerto
                          Docker.                 3000.
  -----------------------------------------------------------------------

## 6. Entregables

1.  Aplicación web funcional.
2.  Gateway y cuatro microservicios.
3.  Esquema y persistencia PostgreSQL.
4.  Configuración Docker Compose.
5.  Colección de pruebas Postman.
6.  Documentación de análisis, actores, arquitectura, stack, plan e
    instalación.
7.  Evidencia de ejecución y resultados de pruebas.

## 7. Riesgos de ejecución

-   **Variables incompletas:** validar `.env` y `docker compose config`
    antes de construir.
-   **Puerto ocupado:** revisar procesos que utilizan el puerto 3000.
-   **Servicio no saludable:** consultar logs del contenedor afectado y
    sus dependencias.
-   **Datos importantes:** no eliminar volúmenes como parte de una
    corrección rutinaria.
-   **Cambios de esquema:** respaldar la base antes de aplicar
    migraciones destructivas.

## 8. Comandos de verificación

``` bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=80
```

Para detener conservando los datos:

``` bash
docker compose down
```

No ejecutar `docker compose down -v` salvo que se pretenda borrar
expresamente los datos persistidos y exista un respaldo verificado.
