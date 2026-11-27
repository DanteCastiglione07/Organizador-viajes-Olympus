# AGENTS.md: Organizador Inteligente de Viajes

## Proyecto

Organizador Inteligente de Viajes. Es una app web para facilitar el armado de propuestas de viaje entre clientes y agencias.

El cliente carga una solicitud de viaje (destino, fechas, pasajeros, presupuesto y preferencias) y después acepta la propuesta o pide cambios.

El asesor recibe las solicitudes, arma la propuesta con el itinerario día por día y los costos, y se la envía al cliente. La IA (Claude) le puede armar un primer borrador de las actividades, que el asesor revisa y edita.

La especificación completa está en `docs/spec.md`.

## Comandos

```
npm install       # instala las dependencias
npm run db:init   # crea la base "organizador_viajes" con datos de ejemplo (si existe, la borra)
npm run dev       # levanta el servidor y se reinicia solo al guardar cambios
npm start         # levanta el servidor en http://localhost:3000
npm test          # tests unitarios y de integración (no necesitan la base)
npm run test:db   # tests contra MySQL (necesitan XAMPP encendido)
npm run demo      # arma demo/ (index.html, app.js y styles.css) a partir de public/
```

## Estructura

```
src/config/        reglas.js (todas las reglas y límites), entorno.js (.env), db.js (pool de MySQL)
src/routes/        qué URL va a qué controller y quién puede usarla
src/controllers/   reciben el pedido HTTP y arman la respuesta
src/services/      reglas de negocio (validaciones, estados, total, IA)
src/repositories/  consultas SQL
src/middlewares/   autenticación (401 / 403) y manejo de errores
src/utils/         AppError, reloj (hora de Argentina), validaciones, paginación
public/            frontend (HTML, CSS y JavaScript)
database/          schema.sql e init.js
tests/             unitarios, integración, db y dobles de prueba
demo/             versión sin servidor: demo/fuente/ es el código; index.html, app.js, styles.css y media/ se generan
netlify.toml      publica la demo en Netlify (arma con npm run demo y publica demo/)
```

## Estilo de código

- Nombres claros en español. Funciones cortas que hagan una sola cosa.
- Comentarios breves en las partes importantes.
- Nada de números mágicos: los límites y reglas van en `src/config/reglas.js`.
- Las consultas SQL van solo en `repositories/`, y siempre con parámetros (`?`).
- Las reglas de negocio van en `services/`. Los controllers solo reciben y responden.
- Los errores se tiran con `AppError` y siempre salen con la forma `{ error: { codigo, mensaje } }`.
- En el frontend el texto se pone con `textContent`, nunca con `innerHTML`.
- Todos los mensajes que ve el usuario, en español.
- Tablas de la base en plural y snake_case: usuarios, solicitudes, propuestas, dias_itinerario.

## Reglas del negocio

- La app no hace reservas ni cobra pagos.
- La IA no pone precios: solo sugiere actividades por día. Los costos los carga el asesor.
- Ninguna propuesta llega al cliente sin que el asesor la envíe.
- Un cliente no puede ver datos de otro cliente.
- El total lo calcula el servidor, no el navegador.

## Niveles de autonomía

### Puede hacerlo solo

- Leer cualquier archivo del proyecto.
- Correr `npm test`.
- Explicar cómo funciona una parte del código.
- Proponer cambios, explicándolos antes de hacerlos.
- Escribir tests nuevos.

### Necesita mi confirmación antes

- Modificar código de `src/` o `public/`: primero me explica qué va a hacer y qué archivos va a tocar.
- Agregar una dependencia nueva.
- Cambiar `database/schema.sql` o correr `npm run db:init`, que borra la base.
- Cambiar el prompt que se le manda a la IA (`src/services/ia.service.js`).
- Hacer un commit.

### Prohibido

- Tocar el archivo `.env` o escribir claves y contraseñas en el código.
- Hacer `git push --force` o borrar ramas.
- Ejecutar SQL a mano que borre o cambie datos.
- Borrar o desactivar un test para que pasen los demás.
- Agregar funcionalidades que no están en la SPEC.
- Hacer que la IA ponga precios o envíe propuestas sin el asesor.

## Cómo trabajar

- Antes de escribir código, explicame qué vas a hacer y qué archivos vas a usar.
- Trabajá de a una funcionalidad por vez.
- Cuando termines, `npm test` tiene que pasar entero.
- Si tocaste algo de `public/`, corré `npm run demo` para que la demo quede igual. No edites a mano `demo/index.html`, `demo/app.js` ni `demo/styles.css`.
- Decime qué cambiaste y cómo lo puedo probar yo.

## Subagentes

En `.cursor/agents/` hay tres:

- `revisor`: revisa seguridad y robustez antes de subir algo. Solo lectura.
- `explicador`: explica cómo funciona una parte del proyecto. Solo lectura.
- `documentador`: escribe o actualiza documentación. Solo toca archivos `.md`.
