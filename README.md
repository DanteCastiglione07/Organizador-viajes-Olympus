# Organizador Inteligente de Viajes

Trabajo final de Generación T · Dante Castiglione · 5to 2da · ET 20 DE 20.

Es una app web donde el **cliente** pide su viaje (destino, fechas, pasajeros, presupuesto y preferencias) y el **asesor** de la agencia le arma la propuesta con el itinerario día por día y los costos. La IA le puede sugerir las actividades de cada día, pero nada le llega al cliente hasta que el asesor lo revisa y lo envía. El cliente acepta la propuesta o pide cambios, y el asesor arma una versión nueva.

La especificación completa (reglas, modelo de datos y contrato de la API) está en [`docs/spec.md`](docs/spec.md).

![Pantalla de acceso](docs/capturas/acceso.jpg)

## Tecnologías

- **Frontend:** HTML, CSS y JavaScript (módulos), con diseño Liquid Glass sobre un video de fondo empañado. Los títulos van en EB Garamond (la misma letra del logo de Olympus) y el resto en Montserrat; las dos fuentes están dentro del proyecto, en `public/fonts`, con su licencia libre (OFL).
- **Backend:** Node.js con Express, separado en rutas, controllers, services y repositories.
- **Base de datos:** MySQL (la de XAMPP).
- **Sesión:** tokens JWT y contraseñas encriptadas con bcrypt.
- **IA:** API de Claude para el borrador del itinerario (opcional).
- **Tests:** el test runner que trae Node (`node --test`).

## Probarlo rápido: demo con doble clic

Si solo querés ver la página, descargá el repositorio (botón verde **Code** > **Download ZIP**), descomprimilo y abrí **`demo/index.html`** con doble clic. No hace falta instalar nada. La carpeta `demo` funciona sola: trae su propia copia del video y el logo, así que se puede copiar a cualquier lado.

Usa los mismos servicios del backend (validaciones, reglas, estados y permisos), pero corriendo dentro del navegador: los datos se guardan en el navegador en vez de en MySQL y la IA está simulada. Arriba de todo hay un botón para reiniciar los datos de ejemplo. Los usuarios de prueba son los mismos de la tabla de abajo.

La demo se arma con `npm run demo`, que junta el JavaScript de `public/js` en un solo archivo y cambia `api.js` por `demo/fuente/api-local.js`. Si cambiás algo en `public/`, volvé a correrlo.

### Publicarla en Netlify

El archivo `netlify.toml` ya tiene la configuración: arma la demo con `npm run demo` y publica la carpeta `demo`. En Netlify alcanza con importar el repositorio de GitHub, y cada `git push` actualiza la página sola. La versión completa no se puede publicar ahí, porque necesita Node y MySQL corriendo todo el tiempo y Netlify solo sirve páginas.

## Cómo correrlo (versión completa)

Hace falta tener instalados Node.js 18 o más nuevo y XAMPP.

1. Abrir el XAMPP Control Panel y apretar **Start** en MySQL. Apache no hace falta.
2. Abrir la carpeta del proyecto, hacer clic en la barra de dirección del Explorador, escribir `cmd` y apretar Enter. Se abre la consola ya parada en esa carpeta.
3. Crear el archivo de configuración con `copy .env.example .env` y abrirlo con `notepad .env`. Ahí hay que completar `JWT_SECRET` con un texto largo. El resto ya viene listo para XAMPP (usuario `root`, contraseña vacía y `DB_HOST=127.0.0.1`).
4. `npm install` para instalar las librerías.
5. `npm run db:init`, que crea la base con los datos de ejemplo.
6. `npm start` y abrir http://localhost:3000 en el navegador. La consola tiene que quedar abierta mientras se usa la página; para apagarla, Ctrl+C.

Las veces siguientes alcanza con prender MySQL en XAMPP, abrir la consola en la carpeta y correr `npm start`.

En esta versión no se puede abrir `public/index.html` con doble clic: el navegador bloquea los módulos de JavaScript cuando se abre un archivo suelto, y además todo lo que muestra la página viene de la API. Para eso está la demo.

Usuarios de prueba:

| Rol | Email | Contraseña |
| --- | --- | --- |
| Cliente | cliente@mail.com | cliente123 |
| Cliente | ana@mail.com | cliente123 |
| Asesor | asesora@agencia.com | asesor123 |

### IA (opcional)

Para que funcione el botón "Generar borrador con IA", poné tu clave en `ANTHROPIC_API_KEY` dentro del `.env`. Sin clave, la app funciona igual: el botón avisa que la IA no está disponible y el asesor arma el itinerario a mano.

## Tests

```
npm test          # 58 tests unitarios y de integración HTTP, no necesitan la base
npm run test:db   # 9 tests contra MySQL; usan una base aparte (organizador_viajes_test)
```

La salida de las dos corridas está en [`evidencia/`](evidencia/).

## Pantallas

| Cliente | Asesor |
| --- | --- |
| ![Pantalla del cliente](docs/capturas/cliente.jpg) | ![Panel del asesor](docs/capturas/asesor.jpg) |

En el celular:

![Pantalla del cliente en el celular](docs/capturas/celular.jpg)

En las capturas, el borrador de la IA es simulado porque las tomé sin clave de API.

## Estructura

```
src/
  config/        reglas.js (reglas y límites), entorno.js (.env), db.js
  routes/        rutas de la API y quién puede usar cada una
  controllers/   reciben el pedido HTTP y arman la respuesta
  services/      reglas de negocio: solicitudes, propuestas, sesión e IA
  repositories/  consultas SQL con parámetros
  middlewares/   autenticación (401 / 403) y manejo de errores
  utils/         AppError, reloj de Argentina, validaciones, paginación
public/          frontend
database/        schema.sql e init.js
tests/           unitarios, integración, db y dobles de prueba
docs/            spec.md y capturas
demo/            versión que se abre con doble clic (se arma con npm run demo)
.cursor/agents/  subagentes: revisor, explicador y documentador
AGENTS.md        reglas para trabajar con agentes de IA en este proyecto
```

## Seguridad

- El `.env` no se sube (está en `.gitignore`). Las claves nunca están en el código.
- Todas las consultas SQL usan parámetros, así lo que escribe el usuario no se puede ejecutar como SQL.
- Las rutas protegidas responden 401 sin sesión y 403 si el rol no corresponde.
- Un cliente no puede ver ni responder nada de otro cliente.
- La API solo acepta pedidos del navegador desde la dirección de `FRONTEND_URL` (CORS).
