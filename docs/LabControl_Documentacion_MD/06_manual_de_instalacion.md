# LabControl --- Manual de instalación y puesta en marcha

**Documento:** Manual de instalación\
**Versión:** 1.0\
**Fecha:** 8 de diciembre de 2026\
**Entorno de referencia:** Linux con KDE Plasma

## 1. Objetivo

Explicar cómo preparar el equipo, configurar las variables, construir
los contenedores, iniciar LabControl, comprobar su funcionamiento y
detenerlo sin perder la información almacenada.

## 2. Requisitos previos

-   Linux, Windows o macOS.
-   Docker Engine (en Linux) o Docker Desktop (Windows/macOS).
-   Docker Compose v2 (`docker compose`).
-   Navegador web actualizado.
-   Acceso a la carpeta del proyecto LabControl.

No es necesario instalar Node.js ni PostgreSQL en el sistema anfitrión
si la versión del proyecto ejecuta esos componentes dentro de Docker.

## 3. Verificar Docker en Linux

Abre una terminal y ejecuta:

``` bash
docker --version
docker compose version
```

Si Docker está instalado pero el servicio no está activo:

``` bash
sudo systemctl enable --now docker
```

Comprueba el estado:

``` bash
systemctl status docker --no-pager
```

Si tu usuario no tiene permisos para ejecutar Docker, puedes anteponer
`sudo` a los comandos. Agregar un usuario al grupo `docker` concede
privilegios elevados equivalentes, por lo que debe hacerse solo si se
comprende esa implicación.

## 4. Ubicar el proyecto

En el entorno de referencia, el proyecto se encuentra en:

``` bash
cd ~/Descargas/LabControl
```

Verifica que estén presentes los archivos principales:

``` bash
ls -la
```

Deberías encontrar, entre otros, `docker-compose.yml`, `Dockerfile`,
`gateway.js`, `package.json`, `.env.example`, `db/`, `services/` y
`public/`.

Si el proyecto está en otra carpeta, utiliza la ruta real en los
comandos siguientes.

## 5. Configurar variables de entorno

Crea el archivo local `.env` a partir de la plantilla:

``` bash
cp .env.example .env
```

Edita el archivo:

``` bash
nano .env
```

Revisa las variables disponibles en `.env.example`. Como mínimo,
establece valores privados y robustos para la contraseña de base de
datos y el secreto de firma de tokens, utilizando los nombres exactos
que espera el proyecto.

No publiques `.env`, no lo compartas en capturas y no sustituyas los
nombres de variables por otros arbitrarios. Guarda el archivo y cierra
el editor.

Comprueba que la configuración Compose sea válida:

``` bash
docker compose config --quiet
```

Si el comando muestra un error, corrige la variable o sintaxis indicada
antes de continuar.

## 6. Construir e iniciar LabControl

Desde la carpeta que contiene `docker-compose.yml`, ejecuta:

``` bash
docker compose up -d --build
```

La primera ejecución puede tardar mientras Docker descarga imágenes,
construye la aplicación y PostgreSQL inicializa sus tablas.

Consulta el estado:

``` bash
docker compose ps
```

Los servicios deben aparecer como `Up` o `healthy`, según sus health
checks. Si alguno aparece como `Exited`, `Restarting` o `unhealthy`,
consulta sus registros:

``` bash
docker compose logs --tail=100
```

Para seguir los registros en tiempo real:

``` bash
docker compose logs -f
```

Para salir de la vista de logs utiliza `Ctrl+C`; esto no detiene los
contenedores.

## 7. Abrir la aplicación

En el navegador abre:

``` text
http://localhost:3000
```

El puerto 3000 corresponde al frontend y API Gateway de la versión
documentada. El navegador debe utilizar el Gateway, no las direcciones
internas de los microservicios.

## 8. Cuentas de demostración

La documentación del proyecto incluye las siguientes cuentas
precargadas. La contraseña inicial de demostración indicada en el README
es `LabControl2026!`.

  Perfil          Usuario de demostración
  --------------- -------------------------
  Alumno          `2023211850`
  Alumna          `2023211950`
  Alumno          `2023211308`
  Alumno          `2023211576`
  Alumno          `2023211504`
  Docente         `rogelio.reyes`
  Docente         `sthefany.villarreal`
  Docente         `jose.olivera`
  Docente         `cinthia.jimenez`
  Docente         `juan.martinez`
  Docente         `maribel.arriaga`
  Encargado       `encargado`
  Administrador   `admin`
  Supervisor      `supervisor`

**Advertencia:** estas credenciales son únicamente para pruebas locales.
Cámbialas antes de utilizar información real o exponer el sistema a una
red. Si la base de datos ya existía, las cuentas reales pueden diferir
de las credenciales iniciales del README.

## 9. Flujo básico para comprobar el sistema

1.  Inicia sesión como alumno.
2.  Consulta el catálogo y localiza un activo disponible.
3.  Crea una solicitud indicando motivo y fecha prevista de devolución.
4.  Cierra sesión e inicia como docente.
5.  Revisa la solicitud y apruébala o recházala.
6.  Si fue aprobada, inicia como encargado.
7.  Registra la entrega y condición inicial.
8.  Registra la devolución y condición recibida.
9.  Comprueba que un activo devuelto en buen estado pueda quedar
    disponible y que uno dañado permanezca bloqueado.
10. Inicia como administrador o supervisor para consultar la información
    permitida y revisar la bitácora.

## 10. Verificación de endpoints

La documentación de la aplicación describe estas rutas principales desde
el Gateway:

``` text
POST  http://localhost:3000/api/auth/login
GET   http://localhost:3000/api/auth/users
POST  http://localhost:3000/api/auth/users
GET   http://localhost:3000/api/inventory/items
POST  http://localhost:3000/api/inventory/items
PATCH http://localhost:3000/api/inventory/items/:id
POST  http://localhost:3000/api/loans
GET   http://localhost:3000/api/loans
PATCH http://localhost:3000/api/loans/:id/action
GET   http://localhost:3000/api/loans/incidents
POST  http://localhost:3000/api/loans/incidents
GET   http://localhost:3000/api/audit/events
GET   http://localhost:3000/health
```

Las rutas de negocio protegidas requieren el encabezado:

``` http
Authorization: Bearer <token>
Content-Type: application/json
```

También se incluye una colección de Postman en
`postman/LabControl.postman_collection.json`.

## 11. Detener y volver a iniciar

Para detener el entorno sin eliminar el volumen de PostgreSQL:

``` bash
docker compose down
```

Para volver a iniciarlo:

``` bash
docker compose up -d
```

Para reconstruir después de modificar código:

``` bash
docker compose up -d --build
```

**No ejecutes `docker compose down -v` como método normal de apagado.**
La opción `-v` elimina los volúmenes del proyecto y puede borrar la base
de datos persistente.

## 12. Respaldo básico de PostgreSQL

El nombre del contenedor, usuario y base de datos depende del
`docker-compose.yml` y `.env` instalados. Identifica primero el
contenedor:

``` bash
docker compose ps
```

Después realiza el respaldo utilizando el nombre de contenedor, usuario
y base reales configurados en el proyecto. Ejemplo orientativo:

``` bash
docker exec -t labcontrol-db-1 pg_dump -U <usuario_db> <nombre_db> > labcontrol_backup.sql
```

Sustituye los marcadores por los valores reales. Guarda el archivo de
respaldo en una ubicación segura y comprueba periódicamente que pueda
restaurarse. No compartas el respaldo si contiene datos personales.

## 13. Solución de problemas

### 13.1 El puerto 3000 ya está ocupado

Comprueba qué proceso utiliza el puerto:

``` bash
sudo ss -ltnp | grep ':3000'
```

Detén o reconfigura el servicio que lo ocupa, o modifica el mapeo de
puertos en Compose si conoces sus implicaciones.

### 13.2 Un contenedor no inicia

``` bash
docker compose ps
docker compose logs --tail=100 <servicio>
```

Revisa el nombre del servicio mostrado por `docker compose ps`, las
variables de entorno y las dependencias.

### 13.3 Error de conexión a PostgreSQL

Comprueba que el contenedor de base de datos esté saludable, que las
variables de usuario/contraseña/base coincidan y que los servicios
utilicen el hostname interno definido en Compose, no `localhost` para
referirse a otro contenedor.

### 13.4 La página no carga

Verifica que el Gateway esté activo y que el puerto 3000 esté publicado:

``` bash
docker compose ps
curl -i http://localhost:3000/health
```

Si `/health` no está implementado en esa revisión, utiliza los logs del
Gateway y prueba la página principal `http://localhost:3000`.

### 13.5 Cambios de código no aparecen

Reconstruye los servicios:

``` bash
docker compose up -d --build
```

Luego revisa:

``` bash
docker compose ps
docker compose logs --tail=60
```

### 13.6 No aparecen las cuentas de demostración

Comprueba si la base ya tenía datos. La inicialización SQL normalmente
se ejecuta al crear por primera vez el volumen de base de datos; cambiar
el archivo de inicialización no necesariamente modifica una base
existente. No elimines el volumen para resolverlo sin respaldo y
autorización expresa.

## 14. Seguridad y operación responsable

-   Cambiar las credenciales demo.
-   Utilizar secretos fuertes y únicos.
-   No publicar `.env` ni credenciales.
-   No exponer PostgreSQL a redes no confiables.
-   Habilitar HTTPS antes de publicar el sistema fuera del entorno
    local.
-   Crear respaldos y verificar restauraciones.
-   Revisar permisos por rol en backend.
-   Mantener Docker y las imágenes actualizadas.
-   Utilizar datos ficticios en demostraciones académicas.

## 15. Desinstalación

Para detener y retirar los contenedores y redes del proyecto sin borrar
la base persistida:

``` bash
docker compose down
```

La eliminación de volúmenes es una acción destructiva y debe realizarse
únicamente cuando se quiera borrar expresamente la información, se haya
confirmado el objetivo y exista un respaldo que pueda restaurarse.

## 16. Resultado esperado

Al finalizar la instalación, el entorno debe mostrar los contenedores
activos, la base de datos debe conservar la información en su volumen
persistente y la aplicación debe estar disponible en
`http://localhost:3000`. El ciclo de solicitud, autorización, entrega y
devolución debe poder comprobarse con cuentas de distintos roles.
