// El "servidor" de la demo: corre dentro del navegador y usa los MISMOS servicios que el backend
// (validaciones, reglas de negocio, estados y permisos). Cambian solo tres cosas:
// - los datos se guardan en el navegador (localStorage) en vez de en MySQL;
// - la IA está simulada, porque la demo no tiene clave de la API;
// - el token se firma con token-local.js en vez de jsonwebtoken.
// Las rutas son las mismas de src/routes/rutas.js y las respuestas tienen la misma forma.
const AppError = require('../../src/utils/AppError');
const { ROLES } = require('../../src/config/reglas');
const { crearAuthService } = require('../../src/services/auth.service');
const { crearSolicitudesService } = require('../../src/services/solicitudes.service');
const { crearPropuestasService } = require('../../src/services/propuestas.service');
const { crearIAService } = require('../../src/services/ia.service');
const { crearRelojDelSistema } = require('../../src/utils/reloj');
const { leerId } = require('../../src/controllers/leerId');
const { crearRepositoriosEnMemoria } = require('../../tests/dobles/repositoriosEnMemoria');

const CLAVE_DATOS = 'organizador_viajes_demo_datos';
const CLAVE_SECRETO = 'organizador_viajes_demo_secreto';
const SESION = 'sesion'; // ruta que pide estar logueado, con cualquier rol

// ---------- Guardar y leer del navegador ----------
function leerGuardado() {
  try {
    const texto = localStorage.getItem(CLAVE_DATOS);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null; // si el navegador no deja leer, se arranca con los datos de ejemplo
  }
}

function guardar(estado) {
  try {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(estado));
  } catch {
    // Si el navegador no deja guardar, los cambios duran hasta recargar la página.
  }
}

// Clave para firmar los tokens: una distinta por navegador, creada la primera vez.
function leerSecreto() {
  try {
    let secreto = localStorage.getItem(CLAVE_SECRETO);
    if (!secreto) {
      const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
      secreto = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(CLAVE_SECRETO, secreto);
    }
    return secreto;
  } catch {
    return 'demo-sin-almacenamiento';
  }
}

// ---------- Datos de ejemplo ----------
// Son los mismos de npm run db:init. Las contraseñas vienen ya encriptadas desde armar-demo.js
// (la constante DATOS_DE_EJEMPLO la completa esbuild al armar la demo).
async function cargarDatosDeEjemplo({ usuariosRepo, solicitudesRepo }) {
  const ids = {};
  for (const usuario of DATOS_DE_EJEMPLO.usuarios) {
    ids[usuario.email] = (await usuariosRepo.crear(usuario)).id;
  }
  for (const { email, ...solicitud } of DATOS_DE_EJEMPLO.solicitudes) {
    await solicitudesRepo.crear({ idCliente: ids[email], ...solicitud });
  }
}

// ---------- IA simulada ----------
// Devuelve un JSON como el que pide el prompt. La respuesta pasa por la misma validación
// que la de la IA de verdad (interpretarRespuesta en ia.service.js).
async function iaSimulada({ prompt }) {
  const cantidad = Number(/Cantidad de días: (\d+)/.exec(prompt)[1]);
  const destino = (/Destino: (.+)/.exec(prompt) || [])[1] || 'destino';
  const ideas = [
    `Llegada a ${destino}, check-in y paseo por el centro.`,
    'Excursión de día completo a los alrededores.',
    'Mañana libre y visita a un mirador al atardecer.',
    'Actividad al aire libre según las preferencias del grupo.'
  ];
  const dias = Array.from({ length: cantidad }, (_, i) => ({
    numero_dia: i + 1,
    actividades: i === cantidad - 1 && cantidad > 1 ? 'Desayuno tranquilo y regreso.' : ideas[i % ideas.length]
  }));
  return JSON.stringify({ dias });
}

// ---------- Armado (una sola vez, la primera vez que se usa) ----------
let preparado = null;

function preparar() {
  if (!preparado) {
    preparado = (async () => {
      const guardado = leerGuardado();
      const repos = crearRepositoriosEnMemoria(guardado);
      if (!guardado) {
        await cargarDatosDeEjemplo(repos);
        guardar(repos.exportarEstado());
      }
      const reloj = crearRelojDelSistema();
      const ia = crearIAService({ clave: 'demo', llamarModelo: iaSimulada });
      const { usuariosRepo, solicitudesRepo, propuestasRepo } = repos;
      return {
        repos,
        auth: crearAuthService({ usuariosRepo, jwtSecreto: leerSecreto() }),
        solicitudes: crearSolicitudesService({ solicitudesRepo, propuestasRepo, usuariosRepo, reloj }),
        propuestas: crearPropuestasService({ solicitudesRepo, propuestasRepo, reloj, ia })
      };
    })();
  }
  return preparado;
}

// ---------- Rutas (las mismas de src/routes/rutas.js) ----------
// [método, ruta, quién puede usarla, qué hace]. Lo que hace devuelve [status, respuesta].
const RUTAS = [
  ['GET', '/salud', null, async () => [200, { estado: 'ok' }]],

  ['POST', '/auth/registro', null, async (s, p) => [201, await s.auth.registrar(p.cuerpo)]],
  ['POST', '/auth/login', null, async (s, p) => [200, await s.auth.iniciarSesion(p.cuerpo)]],
  ['GET', '/auth/yo', SESION, async (s, p) => [200, { usuario: await s.auth.obtenerPerfil(p.usuario.id) }]],

  ['POST', '/solicitudes', ROLES.CLIENTE, async (s, p) => [201, {
    solicitud: await s.solicitudes.crear(p.usuario, p.cuerpo),
    mensaje: 'Solicitud enviada. Un asesor la va a revisar y te va a mandar la propuesta.'
  }]],
  ['GET', '/solicitudes', SESION, async (s, p) => [200, await s.solicitudes.listar(p.usuario, p.consulta)]],
  ['GET', '/solicitudes/:id', SESION, async (s, p) => [200, await s.solicitudes.obtenerDetalle(p.usuario, leerId(p.id))]],
  ['GET', '/clientes/:id/historial', ROLES.ASESOR, async (s, p) => [200, await s.solicitudes.historialDelCliente(p.usuario, leerId(p.id))]],

  ['POST', '/solicitudes/:id/propuestas', ROLES.ASESOR, async (s, p) => [201, { propuesta: await s.propuestas.crearBorrador(p.usuario, leerId(p.id), p.cuerpo) }]],
  ['POST', '/solicitudes/:id/borrador-ia', ROLES.ASESOR, async (s, p) => [200, await s.propuestas.generarBorradorConIA(p.usuario, leerId(p.id))]],
  ['PUT', '/propuestas/:id', ROLES.ASESOR, async (s, p) => [200, { propuesta: await s.propuestas.editarBorrador(p.usuario, leerId(p.id), p.cuerpo) }]],
  ['DELETE', '/propuestas/:id', ROLES.ASESOR, async (s, p) => {
    await s.propuestas.eliminarBorrador(p.usuario, leerId(p.id));
    return [204, null];
  }],
  ['POST', '/propuestas/:id/enviar', ROLES.ASESOR, async (s, p) => [200, { propuesta: await s.propuestas.enviar(p.usuario, leerId(p.id)) }]],

  ['POST', '/propuestas/:id/aceptar', ROLES.CLIENTE, async (s, p) => [200, { propuesta: await s.propuestas.aceptar(p.usuario, leerId(p.id)) }]],
  ['POST', '/propuestas/:id/pedir-cambios', ROLES.CLIENTE, async (s, p) => [200, { propuesta: await s.propuestas.pedirCambios(p.usuario, leerId(p.id), p.cuerpo) }]]
];

// Compara "/solicitudes/:id" con "/solicitudes/7". Si coincide, devuelve { id: '7' }.
function coincide(patron, camino) {
  const partesPatron = patron.split('/');
  const partesCamino = camino.split('/');
  if (partesPatron.length !== partesCamino.length) return null;
  const parametros = {};
  for (let i = 0; i < partesPatron.length; i++) {
    if (partesPatron[i].startsWith(':')) parametros[partesPatron[i].slice(1)] = decodeURIComponent(partesCamino[i]);
    else if (partesPatron[i] !== partesCamino[i]) return null;
  }
  return parametros;
}

// Lo mismo que hacen autenticar y soloRol en src/middlewares/autenticacion.js.
function revisarPermiso(servicios, quien, token) {
  if (!quien) return null;
  if (!token) throw AppError.noAutenticado();
  const usuario = servicios.auth.verificarToken(token);
  if (quien !== SESION && usuario.rol !== quien) throw AppError.sinPermiso(`Esta acción es solo para el rol ${quien}.`);
  return usuario;
}

// Copia "como si hubiera viajado en JSON": así nada se comparte por referencia con las pantallas.
const comoJSON = (valor) => (valor === undefined || valor === null ? valor : JSON.parse(JSON.stringify(valor)));

// Atiende un pedido y devuelve { status, datos }, con el mismo formato de error que el servidor.
async function atender({ metodo, ruta, cuerpo, token }) {
  const servicios = await preparar();
  const url = new URL(ruta, 'http://demo.local');
  try {
    for (const [metodoRuta, patron, quien, accion] of RUTAS) {
      if (metodoRuta !== metodo) continue;
      const parametros = coincide(patron, url.pathname);
      if (!parametros) continue;
      const usuario = revisarPermiso(servicios, quien, token);
      const [status, datos] = await accion(servicios, {
        usuario,
        id: parametros.id,
        cuerpo: cuerpo === undefined ? {} : comoJSON(cuerpo),
        consulta: Object.fromEntries(url.searchParams)
      });
      return { status, datos: comoJSON(datos) };
    }
    return { status: 404, datos: { error: { codigo: 'RUTA_NO_ENCONTRADA', mensaje: `No existe ${metodo} ${url.pathname}` } } };
  } catch (error) {
    if (error instanceof AppError) {
      return { status: error.status, datos: { error: { codigo: error.codigo, mensaje: error.message } } };
    }
    console.error(error);
    return {
      status: 500,
      datos: { error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado. Si sigue pasando, avisale a la agencia.' } }
    };
  } finally {
    if (metodo !== 'GET') guardar(servicios.repos.exportarEstado());
  }
}

// Borra todo lo guardado: la próxima vez arranca con los datos de ejemplo.
function reiniciar() {
  try {
    localStorage.removeItem(CLAVE_DATOS);
  } catch {
    // nada que hacer
  }
}

module.exports = { atender, reiniciar };
