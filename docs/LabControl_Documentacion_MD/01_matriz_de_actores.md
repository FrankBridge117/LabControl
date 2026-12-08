# LabControl --- Matriz de actores, responsabilidades y permisos

**Documento:** Matriz de actores\
**Sistema:** LabControl --- Inventario y préstamo universitario\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026

## 1. Propósito

Identificar a las personas que interactúan con LabControl, definir sus
responsabilidades y delimitar las operaciones permitidas. El control de
acceso se aplica tanto en la interfaz como en los servicios de backend;
ocultar una opción visual no sustituye la validación del permiso en el
servidor.

## 2. Actores del sistema

  -----------------------------------------------------------------------
  Actor                   Responsabilidades       Permisos
                          principales             
  ----------------------- ----------------------- -----------------------
  **Alumno**              Consultar el catálogo,  Iniciar/cerrar sesión;
                          revisar disponibilidad, consultar inventario;
                          solicitar recursos y    crear solicitudes;
                          dar seguimiento a sus   consultar únicamente
                          solicitudes y           sus propias solicitudes
                          préstamos.              y préstamos. No puede
                                                  aprobar, entregar,
                                                  devolver ni administrar
                                                  activos.

  **Docente**             Revisar solicitudes de  Consultar solicitudes
                          préstamo y decidir si   pendientes y aprobar o
                          se autorizan o          rechazar solicitudes.
                          rechazan.               No registra entregas ni
                                                  devoluciones, salvo que
                                                  también tenga asignado
                                                  otro rol autorizado.

  **Encargado**           Operar físicamente el   Consultar inventario;
                          inventario; verificar   registrar entrega de
                          identidad y condición   solicitudes aprobadas;
                          del recurso; registrar  registrar devolución y
                          entregas, devoluciones  condición recibida;
                          e incidencias.          reportar incidencias;
                                                  apoyar en el alta o
                                                  actualización operativa
                                                  de activos conforme a
                                                  la política del
                                                  sistema.

  **Administrador**       Configurar y mantener   Administrar usuarios;
                          el sistema, gestionar   gestionar inventario;
                          cuentas y activos, y    consultar préstamos,
                          supervisar las          incidencias e
                          operaciones.            historial; realizar
                                                  operaciones
                                                  administrativas. Las
                                                  acciones críticas deben
                                                  quedar auditadas.

  **Supervisor**          Consultar el estado     Consultar reportes,
                          general, indicadores,   inventario, préstamos,
                          historial e incidencias incidencias y
                          para fines de           auditoría. No debe
                          seguimiento y rendición modificar solicitudes,
                          de cuentas.             préstamos, activos ni
                                                  usuarios.
  -----------------------------------------------------------------------

## 3. Matriz resumida de permisos

Leyenda: **P** = permitido; **---** = no permitido por el rol.

  ------------------------------------------------------------------------------------------
  Operación             Alumno         Docente     Encargado    Administrador    Supervisor
  ---------------- ----------------- ------------ ------------ ---------------- ------------
  Iniciar sesión /         P              P            P              P              P
  cerrar sesión                                                                 

  Consultar                P              P            P              P              P
  catálogo y                                                                    
  disponibilidad                                                                

  Crear solicitud          P             ---          ---            ---            ---

  Consultar                P             ---          ---            ---            ---
  solicitudes                                                                   
  propias                                                                       

  Consultar               ---             P           P\*             P              P
  solicitudes para                                                              
  revisión                                                                      

  Aprobar /               ---             P           ---       Según política      ---
  rechazar                                                      administrativa  
  solicitud                                                                     

  Registrar               ---            ---           P              P             ---
  entrega                                                                       

  Registrar               ---            ---           P              P             ---
  devolución                                                                    

  Registrar               ---            ---           P              P             ---
  incidencia                                                                    

  Consultar         Propio/limitado     Según      Operativo          P              P
  historial y                         asignación                                
  auditoría                                                                     

  Crear / editar          ---            ---         Según            P             ---
  activos                                           permiso                     
                                                   operativo                    

  Administrar             ---            ---          ---             P             ---
  usuarios                                                                      

  Consultar               ---          Limitado    Operativo          P              P
  reportes                                                                      
  generales                                                                     
  ------------------------------------------------------------------------------------------

\* La consulta por parte del encargado se limita a la información
necesaria para ejecutar la entrega y devolución. La matriz debe
alinearse con las rutas reales habilitadas en la versión desplegada.

## 4. Reglas de autorización

1.  Toda operación protegida requiere una sesión válida y un token de
    autenticación vigente.
2.  El backend debe comprobar el rol y, cuando aplique, la propiedad del
    registro.
3.  Un alumno solo puede consultar sus propios préstamos y solicitudes.
4.  La aprobación o rechazo corresponde al docente.
5.  La entrega y devolución corresponden al encargado o administrador.
6.  El supervisor trabaja en modo de consulta; no modifica datos
    operativos.
7.  El administrador puede realizar operaciones de gestión, pero sus
    acciones deben registrarse en auditoría.
8.  La interfaz debe mostrar únicamente las funciones disponibles para
    el rol, sin depender de ello como única barrera de seguridad.

## 5. Casos de uso principales

-   **Alumno:** iniciar sesión → consultar inventario → seleccionar
    activo disponible → indicar motivo y fecha prevista → enviar
    solicitud → consultar estado.
-   **Docente:** iniciar sesión → revisar solicitud pendiente → aprobar
    o rechazar → registrar una observación cuando corresponda.
-   **Encargado:** revisar solicitud aprobada → inspeccionar el activo →
    registrar entrega → recibir el activo → registrar condición →
    generar incidencia si corresponde.
-   **Administrador:** gestionar usuarios y activos → revisar
    operaciones → consultar auditoría y reportes.
-   **Supervisor:** consultar indicadores, historial e incidencias sin
    alterar la operación.

## 6. Consideraciones de seguridad

-   No compartir cuentas entre actores.
-   Sustituir las credenciales de demostración antes de cualquier uso
    con datos reales.
-   Almacenar contraseñas mediante hash seguro (el proyecto documenta
    bcrypt).
-   Proteger secretos JWT y credenciales de base de datos mediante
    variables de entorno.
-   Registrar actor, fecha, acción y entidad en operaciones relevantes.
-   Rechazar en el servidor las acciones no autorizadas, incluso si se
    invoca directamente la API.

## 7. Criterio de aceptación

Cada rol puede ejecutar las operaciones que le corresponden y recibe una
respuesta de acceso denegado al intentar realizar una operación fuera de
sus permisos. Los datos privados de un alumno no son visibles para otros
alumnos.
