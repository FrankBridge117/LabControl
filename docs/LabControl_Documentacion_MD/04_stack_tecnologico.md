# LabControl --- Stack tecnológico

**Documento:** Tecnologías seleccionadas y justificación\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026

## 1. Resumen del stack

  -----------------------------------------------------------------------
  Tecnología              Uso dentro de           Justificación
                          LabControl              
  ----------------------- ----------------------- -----------------------
  HTML5                   Estructura de la        Estándar web compatible
                          interfaz.               con navegadores
                                                  modernos.

  CSS3                    Diseño visual y         Permite separar
                          adaptación de la        presentación, estilos y
                          interfaz.               estructura.

  JavaScript              Interacciones del       Unifica el lenguaje
                          frontend y lógica de    entre cliente y
                          los servicios Node.js.  servidor y facilita el
                                                  intercambio JSON.

  Node.js                 Runtime de Gateway y    Adecuado para servicios
                          microservicios.         HTTP y operaciones de
                                                  entrada/salida
                                                  asíncronas.

  API REST                Comunicación entre      Define recursos y
                          navegador, Gateway y    operaciones mediante
                          servicios.              métodos HTTP conocidos.

  JSON                    Formato de intercambio  Ligero, legible y
                          de datos.               ampliamente soportado.

  PostgreSQL 16           Persistencia de datos.  Base relacional
                                                  robusta, integridad
                                                  referencial y soporte
                                                  de transacciones.

  Docker                  Empaquetado y ejecución Mantiene entornos
                          de componentes.         reproducibles y aísla
                                                  dependencias.

  Docker Compose          Orquestación local del  Permite definir
                          conjunto.               servicios, red,
                                                  dependencias, health
                                                  checks y volúmenes en
                                                  un solo archivo.

  JWT                     Autenticación de        Permite transportar
                          solicitudes protegidas. identidad y claims de
                                                  sesión entre servicios.

  bcrypt                  Hash de contraseñas.    Evita almacenar
                                                  contraseñas en texto
                                                  plano.

  Postman                 Pruebas manuales de     Facilita enviar
                          API.                    solicitudes HTTP,
                                                  revisar respuestas y
                                                  repetir casos.

  Linux / KDE Plasma      Entorno de desarrollo y Docker Engine y Compose
                          despliegue utilizado.   permiten ejecutar el
                                                  proyecto sin instalar
                                                  Node.js ni PostgreSQL
                                                  directamente en el
                                                  anfitrión.
  -----------------------------------------------------------------------

## 2. Explicación de las tecnologías

### 2.1 Frontend: HTML, CSS y JavaScript

La carpeta `public/` contiene la aplicación web. `index.html` define la
estructura, `styles.css` la presentación y `app.js` la interacción con
el usuario y las llamadas a la API.

Esta combinación reduce la complejidad de instalación y permite servir
la interfaz desde el Gateway. La aplicación debe adaptar las opciones
visibles al rol autenticado, pero la autorización real siempre se valida
en el backend.

### 2.2 Node.js y servicios HTTP

Node.js ejecuta el Gateway y los servicios de autenticación, inventario,
préstamos y auditoría. La separación por procesos facilita aislar
responsabilidades y mantener cada servicio de forma independiente.

El repositorio documenta endpoints HTTP REST. La librería concreta de
enrutamiento debe confirmarse en el `package.json` de la versión
instalada; este documento no presupone una dependencia que no esté
verificada.

### 2.3 REST y JSON

REST organiza la comunicación alrededor de recursos y métodos HTTP. JSON
representa los datos de usuarios, activos, solicitudes, acciones y
respuestas.

Ejemplo de cuerpo para una solicitud:

``` json
{
  "item_id": 1,
  "due_at": "2027-01-20",
  "purpose": "Práctica de redes del laboratorio"
}
```

### 2.4 PostgreSQL

PostgreSQL 16 almacena la información persistente. La estructura inicial
de la base se encuentra documentada en `db/init.sql`. El volumen de
Docker conserva los datos aunque se recreen los contenedores.

La versión académica utiliza una instancia compartida por los servicios.
En una evolución productiva se recomienda evaluar bases independientes
por microservicio y mecanismos explícitos de integración.

### 2.5 Docker y Docker Compose

Docker empaqueta cada componente con sus dependencias. Docker Compose
describe los contenedores, redes, variables de entorno, puertos,
dependencias, verificaciones de salud y volúmenes.

Con Compose se puede iniciar el entorno completo mediante:

``` bash
docker compose up -d --build
```

No se requiere instalar Node.js ni PostgreSQL en el sistema anfitrión si
todos los componentes están definidos correctamente en el Compose del
proyecto.

### 2.6 JWT y bcrypt

JWT se utiliza para identificar sesiones en las solicitudes protegidas
mediante el encabezado `Authorization: Bearer`. bcrypt permite almacenar
contraseñas como hashes y no como texto legible.

Los secretos de firma y las contraseñas de base de datos deben residir
en `.env` y no deben publicarse en el repositorio.

### 2.7 Postman

La colección `postman/LabControl.postman_collection.json` contiene
solicitudes base para comprobar los endpoints. Es una herramienta de
apoyo; la aplicación puede ejecutarse sin Postman.

## 3. Requisitos del equipo anfitrión

-   Sistema operativo Linux, Windows o macOS.
-   Docker Engine o Docker Desktop, según el sistema.
-   Docker Compose v2, invocado como `docker compose`.
-   Navegador actualizado.
-   Conexión a Internet únicamente si se deben descargar imágenes de
    contenedores o dependencias durante la primera construcción. Una vez
    descargadas, el despliegue puede funcionar localmente mientras las
    imágenes estén disponibles.

## 4. Justificación global

El stack prioriza simplicidad de despliegue, tecnologías ampliamente
utilizadas y separación de responsabilidades. JavaScript permite
trabajar tanto en la interfaz como en backend; PostgreSQL ofrece
persistencia relacional; Docker Compose facilita levantar y verificar el
conjunto sin instalar manualmente cada runtime en el equipo anfitrión.

## 5. Consideraciones para producción

Antes de utilizar datos institucionales reales se deben configurar
secretos fuertes, HTTPS, política CORS, limitación de intentos,
respaldos automáticos, restauración verificada, monitoreo, pruebas
automatizadas y políticas de retención de auditoría. Las credenciales
incluidas para demostración son exclusivamente de laboratorio y deben
cambiarse.
