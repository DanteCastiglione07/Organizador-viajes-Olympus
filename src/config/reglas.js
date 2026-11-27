// Reglas del negocio en un solo lugar, para no tener "números mágicos" sueltos en el código.
// Si una regla cambia, se cambia acá y lo usan todos (servicios, tests y documentación).

const ROLES = Object.freeze({
  CLIENTE: 'cliente',
  ASESOR: 'asesor'
});

const ESTADOS_SOLICITUD = Object.freeze({
  NUEVA: 'nueva',
  EN_PREPARACION: 'en preparación',
  ENVIADA: 'enviada',
  ACEPTADA: 'aceptada'
});

const ESTADOS_PROPUESTA = Object.freeze({
  BORRADOR: 'borrador',
  ENVIADA: 'enviada',
  ACEPTADA: 'aceptada',
  CAMBIOS_PEDIDOS: 'cambios pedidos'
});

module.exports = Object.freeze({
  ROLES,
  ESTADOS_SOLICITUD,
  ESTADOS_PROPUESTA,

  // Fechas: el "hoy" siempre es el de Argentina, aunque el servidor esté en otra zona horaria.
  ZONA_HORARIA: 'America/Argentina/Buenos_Aires',

  // Solicitudes (los máximos coinciden con las columnas de database/schema.sql)
  DESTINO_LARGO_MAXIMO: 100,
  PREFERENCIAS_LARGO_MAXIMO: 2000,
  PASAJEROS_MINIMO: 1,
  PASAJEROS_MAXIMO: 50,
  PRESUPUESTO_MINIMO: 1,
  DINERO_MAXIMO: 9999999999.99, // lo más grande que entra en DECIMAL(12,2)
  DECIMALES_DINERO: 2,

  // Propuestas
  DIAS_ITINERARIO_MAXIMO: 60,
  ACTIVIDADES_LARGO_MAXIMO: 1000,
  ALOJAMIENTO_LARGO_MAXIMO: 150,
  COMENTARIO_LARGO_MAXIMO: 1000,

  // Usuarios y sesión
  NOMBRE_LARGO_MAXIMO: 100,
  EMAIL_LARGO_MAXIMO: 150,
  TELEFONO_LARGO_MAXIMO: 30,
  AGENCIA_LARGO_MAXIMO: 100,
  CONTRASENA_LARGO_MINIMO: 8,
  CONTRASENA_LARGO_MAXIMO: 72, // bcrypt solo tiene en cuenta los primeros 72 bytes
  BCRYPT_RONDAS: 10,
  TOKEN_DURACION: '8h',

  // Listados
  PAGINA_LIMITE_POR_DEFECTO: 20,
  PAGINA_LIMITE_MAXIMO: 100,
  CUERPO_PEDIDO_MAXIMO: '50kb',

  // IA (borrador del itinerario)
  IA_MODELO_POR_DEFECTO: 'claude-haiku-5-5',
  IA_TIEMPO_MAXIMO_MS: 20000,
  IA_MAX_TOKENS: 2000
});
