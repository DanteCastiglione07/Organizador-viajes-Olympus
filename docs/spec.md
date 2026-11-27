# SPEC: Organizador Inteligente de Viajes

## Objetivo

Hacer una aplicación web que acelere el armado de propuestas de viaje entre clientes y agencias. La IA hace un primer borrador de las actividades de cada día, pero siempre hay un asesor que lo revisa, carga los precios y decide cuándo enviarlo.

## Usuarios

- **Cliente:** quiere viajar y prefiere que una agencia le arme el viaje. No necesita saber nada técnico.
- **Asesor:** trabaja en una agencia, recibe los pedidos y arma las propuestas. Usa la app todos los días.

## Funcionalidades

| # | Funcionalidad | Quién | Estado |
| --- | --- | --- | --- |
| 1 | Registro e inicio de sesión con dos roles; el asesor indica su agencia | Todos | Hecha |
| 2 | Cargar una solicitud de viaje | Cliente | Hecha |
| 3 | Ver el estado de mis solicitudes y sus propuestas | Cliente | Hecha |
| 4 | Ver todas las solicitudes con búsqueda por destino o cliente y filtros por estado y fecha | Asesor | Hecha |
| 5 | Armar una propuesta: itinerario día por día y costos; el servidor calcula el total y avisa si se pasa del presupuesto | Asesor | Hecha |
| 6 | Borrador del itinerario con IA, editable antes de guardar | Asesor | Hecha |
| 7 | Editar o eliminar una propuesta mientras no se envió, y enviarla | Asesor | Hecha |
| 8 | Responder la propuesta: aceptarla o pedir cambios con un comentario (genera una versión nueva) | Cliente | Hecha |
| 9 | Ver el historial de viajes de un cliente | Asesor | Hecha |

## Restricciones

- La app no hace reservas ni cobra pagos. Eso lo sigue haciendo el asesor por fuera.
- Ninguna propuesta llega al cliente sin que el asesor la envíe: los borradores no se muestran al cliente.
- La IA solo sugiere actividades por día. Si escribe un precio, esa frase se descarta.
- El cliente solo puede ver sus propias solicitudes y propuestas.
- El total lo calcula el servidor, no el navegador. La fecha de cada día del itinerario también.
- Las contraseñas se guardan encriptadas con bcrypt, y las claves van en el `.env`, nunca en el código.
- La interfaz está en español, se ve bien en el celular y usa diseño Liquid Glass. El video de fondo es decorativo: va sin sonido y, si la persona activó "reducir movimiento" en su sistema, queda quieto.

## Reglas de negocio

Todos los números salen de `src/config/reglas.js`.

| Dato | Regla |
| --- | --- |
| Destino | Obligatorio, hasta 100 caracteres |
| Fechas | Formato AAAA-MM-DD y fecha real (el 30 de febrero no existe) |
| Fecha de salida | No puede ser anterior a hoy en Argentina (America/Argentina/Buenos_Aires) |
| Fecha de regreso | Posterior a la de salida; el viaje dura como máximo 60 días |
| Pasajeros | Número entero entre 1 y 50 |
| Presupuesto | Entre $1 y $9.999.999.999,99, con hasta 2 decimales |
| Preferencias | Opcional, hasta 2000 caracteres |
| Costos de la propuesta | De $0 en adelante, con hasta 2 decimales; el total no puede superar $9.999.999.999,99 |
| Días del itinerario | Entre 1 y la cantidad de días del viaje; sin repetir; actividades obligatorias (hasta 1000 caracteres) |
| Comentario al pedir cambios | Obligatorio, hasta 1000 caracteres |
| Contraseña | Entre 8 y 72 caracteres |
| Listados | 20 por página por defecto, 100 como máximo |

## Modelo de datos

```
usuarios 1 ── N solicitudes 1 ── N propuestas 1 ── N dias_itinerario
usuarios (asesor) 1 ── N propuestas
```

| Tabla | Campos principales | Reglas en la base |
| --- | --- | --- |
| usuarios | id, nombre, email, contrasena_hash, telefono, rol, agencia, fecha_registro | email único; rol: cliente o asesor |
| solicitudes | id, id_cliente, destino, fecha_salida, fecha_regreso, pasajeros, presupuesto, preferencias, estado, fecha_creacion | FK a usuarios; índices por cliente y por estado |
| propuestas | id, id_solicitud, id_asesor, version, costo_vuelo, costo_alojamiento, costo_actividades, total, generada_con_ia, estado, comentario_cliente, fecha_envio | versión única por solicitud; se borra si se borra la solicitud |
| dias_itinerario | id, id_propuesta, numero_dia, fecha, actividades, alojamiento | número de día único por propuesta; se borra con la propuesta |

## Estados

**Solicitud:** `nueva` → `en preparación` (el asesor guarda un borrador) → `enviada` (el asesor la envía) → `aceptada`, o vuelve a `en preparación` si el cliente pide cambios.

**Propuesta:** `borrador` → `enviada` → `aceptada` o `cambios pedidos`. Solo se edita o elimina en `borrador`. Cada vez que el cliente pide cambios, el asesor arma una versión nueva (2, 3...) y la anterior queda guardada.

Si se elimina el único borrador, la solicitud vuelve a `nueva`.

## Contrato de la API

Todas las rutas empiezan con `/api`. Las protegidas piden el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Quién | Respuesta correcta |
| --- | --- | --- | --- |
| GET | /salud | Todos | 200 `{ estado: "ok" }` |
| POST | /auth/registro | Todos | 201 `{ usuario, token }` |
| POST | /auth/login | Todos | 200 `{ usuario, token }` |
| GET | /auth/yo | Con sesión | 200 `{ usuario }` |
| POST | /solicitudes | Cliente | 201 `{ solicitud, mensaje }` |
| GET | /solicitudes | Con sesión | 200 `{ datos, pagina, limite, total, total_paginas }` |
| GET | /solicitudes/:id | Con sesión | 200 solicitud con `propuestas` (el cliente no ve borradores) |
| GET | /clientes/:id/historial | Asesor | 200 `{ cliente, solicitudes }` |
| POST | /solicitudes/:id/propuestas | Asesor | 201 `{ propuesta }` con `total` y `supera_presupuesto` |
| POST | /solicitudes/:id/borrador-ia | Asesor | 200 `{ generada_con_ia, dias }` (no guarda nada) |
| PUT | /propuestas/:id | Asesor | 200 `{ propuesta }` |
| DELETE | /propuestas/:id | Asesor | 204 sin cuerpo |
| POST | /propuestas/:id/enviar | Asesor | 200 `{ propuesta }` |
| POST | /propuestas/:id/aceptar | Cliente | 200 `{ propuesta }` |
| POST | /propuestas/:id/pedir-cambios | Cliente | 200 `{ propuesta }` |

Filtros de `GET /solicitudes` para el asesor: `?estado=&destino=&cliente=&desde=&hasta=&pagina=&limite=`. El cliente solo recibe las suyas, mande lo que mande.

### Ejemplo: crear una solicitud

```json
POST /api/solicitudes
{
  "destino": "Bariloche",
  "fecha_salida": "2027-07-12",
  "fecha_regreso": "2027-07-16",
  "pasajeros": 4,
  "presupuesto": 2500000,
  "preferencias": "nieve, actividades para chicos"
}
```

### Ejemplo: guardar un borrador

```json
POST /api/solicitudes/1/propuestas
{
  "costo_vuelo": 1200000,
  "costo_alojamiento": 800000,
  "costo_actividades": 300000,
  "generada_con_ia": true,
  "dias": [
    { "numero_dia": 1, "actividades": "Llegada y paseo por el centro", "alojamiento": "Hotel del Lago" },
    { "numero_dia": 2, "actividades": "Cerro Catedral" }
  ]
}
```

El servidor ignora cualquier `total` o `fecha` que mande el navegador y los calcula él.

### Errores

Todos los errores tienen la misma forma:

```json
{ "error": { "codigo": "DATOS_INVALIDOS", "mensaje": "La fecha de salida no es válida." } }
```

| Código HTTP | Cuándo |
| --- | --- |
| 400 | Datos inválidos, JSON mal escrito o id que no es un número |
| 401 | Sin sesión, token vencido o falso, email o contraseña incorrectos |
| 403 | Rol equivocado, o un cliente que intenta ver o responder algo de otro cliente |
| 404 | La solicitud, la propuesta o la ruta no existen |
| 409 | La acción no corresponde al estado (por ejemplo, editar una propuesta ya enviada) o el email ya está en uso |
| 413 | Se mandó algo demasiado grande |
| 503 | La IA no está configurada o falló: el asesor arma el itinerario a mano |
| 500 | Error inesperado (se registra en la consola del servidor) |

## IA

- Modelo: el de `IA_MODELO` en el `.env` (por defecto `claude-haiku-5-5`).
- El prompt está en `src/services/ia.service.js` y pide **solo JSON** con las actividades de cada día.
- La respuesta se valida antes de usarla: se ignoran días fuera del viaje y se descartan las frases con precios.
- Si no hay clave, la API tarda más de 20 segundos o la respuesta no sirve, se devuelve 503 y el asesor sigue a mano.
- Si el cliente pidió cambios, el comentario se le pasa a la IA para la versión nueva.

## Decisiones

- Saqué el estado `rechazada` de la solicitud: ninguna funcionalidad de la SPEC lo usaba (YAGNI).
- Todos los asesores ven todas las solicitudes: hoy la app es para una sola agencia.
- `fecha_envio` se guarda con la hora de Argentina.
- Si un cliente pide la solicitud de otro, la respuesta es 403 y no 404, para que el mensaje explique qué pasó. El revisor marcó que así se puede saber qué números existen (gravedad Baja); lo dejé así a propósito.
- Hay una demo que se abre con doble clic (`demo/index.html`). No tiene reglas propias: usa los mismos servicios del backend, con los repositorios en memoria de los tests guardados en el navegador, y la IA simulada. Así no hay dos versiones de las reglas que se puedan desincronizar.

## Pendientes

- Cualquiera puede registrarse como asesor. En una agencia real, el alta de asesores la haría un administrador.
- No hay límite de pedidos por minuto en el login ni al crear solicitudes: un cliente con un script podría llenar el panel del asesor (lo marcó el revisor como Media).
- No hay recuperación de contraseña.
