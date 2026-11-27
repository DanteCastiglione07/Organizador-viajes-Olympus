// Reglas de negocio de las solicitudes de viaje.
// El servicio valida todo por su cuenta: no confía en que el formulario ya lo revisó.
const AppError = require('../utils/AppError');
const { leerPaginacion } = require('../utils/paginacion');
const { hoyEnArgentina } = require('../utils/reloj');
const { esTexto, esTextoValido, esFechaReal, diasEntre, aEntero, aMonto } = require('../utils/validaciones');
const {
  ROLES,
  ESTADOS_SOLICITUD,
  ESTADOS_PROPUESTA,
  DESTINO_LARGO_MAXIMO,
  PREFERENCIAS_LARGO_MAXIMO,
  PASAJEROS_MINIMO,
  PASAJEROS_MAXIMO,
  PRESUPUESTO_MINIMO,
  DINERO_MAXIMO,
  DIAS_ITINERARIO_MAXIMO
} = require('../config/reglas');

const PRESUPUESTO_MAXIMO_TEXTO = DINERO_MAXIMO.toLocaleString('es-AR');

// Reglas de la SPEC para cargar una solicitud. "hoy" es la fecha de Argentina (AAAA-MM-DD).
// Devuelve el mensaje del primer error que encuentra, o null si los datos están bien.
function validarSolicitud(datos, hoy) {
  if (!esTexto(datos.destino) || datos.destino.trim() === '') {
    return 'El destino es obligatorio.';
  }
  if (datos.destino.trim().length > DESTINO_LARGO_MAXIMO) {
    return `El destino puede tener hasta ${DESTINO_LARGO_MAXIMO} caracteres.`;
  }
  if (!esFechaReal(datos.fecha_salida)) {
    return 'La fecha de salida no es válida.';
  }
  if (!esFechaReal(datos.fecha_regreso)) {
    return 'La fecha de regreso no es válida.';
  }
  if (datos.fecha_salida < hoy) {
    return 'La fecha de salida no puede ser anterior a hoy.';
  }
  if (diasEntre(datos.fecha_salida, datos.fecha_regreso) <= 0) {
    return 'La fecha de regreso tiene que ser posterior a la de salida.';
  }
  if (diasEntre(datos.fecha_salida, datos.fecha_regreso) + 1 > DIAS_ITINERARIO_MAXIMO) {
    return `El viaje puede durar hasta ${DIAS_ITINERARIO_MAXIMO} días.`;
  }
  if (aEntero(datos.pasajeros, PASAJEROS_MINIMO, PASAJEROS_MAXIMO) === null) {
    return `La cantidad de pasajeros tiene que ser un número entero entre ${PASAJEROS_MINIMO} y ${PASAJEROS_MAXIMO}.`;
  }
  if (aMonto(datos.presupuesto, PRESUPUESTO_MINIMO, DINERO_MAXIMO) === null) {
    return `El presupuesto tiene que estar entre $${PRESUPUESTO_MINIMO} y $${PRESUPUESTO_MAXIMO_TEXTO}, con hasta 2 decimales.`;
  }
  const hayPreferencias = datos.preferencias !== undefined && datos.preferencias !== null;
  if (hayPreferencias && (!esTexto(datos.preferencias) || datos.preferencias.trim().length > PREFERENCIAS_LARGO_MAXIMO)) {
    return `Las preferencias tienen que ser texto de hasta ${PREFERENCIAS_LARGO_MAXIMO} caracteres.`;
  }
  return null;
}

function normalizarSolicitud(datos) {
  return {
    destino: datos.destino.trim(),
    fecha_salida: datos.fecha_salida,
    fecha_regreso: datos.fecha_regreso,
    pasajeros: aEntero(datos.pasajeros, PASAJEROS_MINIMO, PASAJEROS_MAXIMO),
    presupuesto: aMonto(datos.presupuesto, PRESUPUESTO_MINIMO, DINERO_MAXIMO),
    preferencias: esTexto(datos.preferencias) ? datos.preferencias.trim() : ''
  };
}

// Filtros del panel del asesor (?estado=&destino=&cliente=&desde=&hasta=).
function leerFiltrosDelAsesor(consulta) {
  const filtros = {};
  const estadosValidos = Object.values(ESTADOS_SOLICITUD);

  if (consulta.estado !== undefined && consulta.estado !== '') {
    if (!estadosValidos.includes(consulta.estado)) {
      throw AppError.datosInvalidos(`El estado tiene que ser uno de estos: ${estadosValidos.join(', ')}.`);
    }
    filtros.estado = consulta.estado;
  }
  for (const campo of ['destino', 'cliente']) {
    // Una búsqueda con solo espacios cuenta como vacía (lo marcó el revisor en la última revisión).
    const texto = esTexto(consulta[campo]) ? consulta[campo].trim() : consulta[campo];
    if (texto === undefined || texto === '') continue;
    if (!esTextoValido(texto, DESTINO_LARGO_MAXIMO)) {
      throw AppError.datosInvalidos(`La búsqueda por ${campo} tiene que ser un texto de hasta ${DESTINO_LARGO_MAXIMO} caracteres.`);
    }
    filtros[campo] = texto;
  }
  for (const campo of ['desde', 'hasta']) {
    if (consulta[campo] !== undefined && consulta[campo] !== '') {
      if (!esFechaReal(consulta[campo])) throw AppError.datosInvalidos(`La fecha "${campo}" no es válida.`);
      filtros[campo] = consulta[campo];
    }
  }
  return filtros;
}

function crearSolicitudesService({ solicitudesRepo, propuestasRepo, usuariosRepo, reloj }) {
  async function crear(cliente, datos = {}) {
    const error = validarSolicitud(datos, hoyEnArgentina(reloj));
    if (error) throw AppError.datosInvalidos(error);
    return solicitudesRepo.crear({ idCliente: cliente.id, ...normalizarSolicitud(datos) });
  }

  // Solo existen dos roles. Cualquier otro no ve nada, aunque mañana se agregue uno nuevo.
  function verificarRolConocido(usuario) {
    if (usuario.rol !== ROLES.CLIENTE && usuario.rol !== ROLES.ASESOR) throw AppError.sinPermiso();
  }

  // El cliente solo ve las suyas. El asesor ve todas y puede filtrar.
  async function listar(usuario, consulta = {}) {
    verificarRolConocido(usuario);
    const { pagina, limite, offset } = leerPaginacion(consulta);
    const filtros = usuario.rol === ROLES.CLIENTE ? { idCliente: usuario.id } : leerFiltrosDelAsesor(consulta);
    const { filas, total } = await solicitudesRepo.listar({ ...filtros, limite, offset });
    return { datos: filas, pagina, limite, total, total_paginas: Math.ceil(total / limite) };
  }

  async function obtenerDetalle(usuario, idSolicitud) {
    verificarRolConocido(usuario);
    const solicitud = await solicitudesRepo.buscarPorId(idSolicitud);
    if (!solicitud) throw AppError.noEncontrado('No existe esa solicitud.');
    if (usuario.rol === ROLES.CLIENTE && solicitud.id_cliente !== usuario.id) {
      throw AppError.sinPermiso('Esa solicitud es de otro cliente.');
    }

    let propuestas = await propuestasRepo.listarPorSolicitud(idSolicitud);
    // Ninguna propuesta llega al cliente sin que el asesor la envíe: los borradores no se muestran.
    if (usuario.rol === ROLES.CLIENTE) {
      propuestas = propuestas.filter((propuesta) => propuesta.estado !== ESTADOS_PROPUESTA.BORRADOR);
    }
    const conAviso = propuestas.map((propuesta) => ({
      ...propuesta,
      supera_presupuesto: propuesta.total > solicitud.presupuesto
    }));
    return { ...solicitud, propuestas: conAviso };
  }

  // Historial de un cliente, para que el asesor vea qué pidió antes.
  // Además de la ruta, el servicio revisa el rol: trae el email y el teléfono del cliente.
  async function historialDelCliente(usuario, idCliente) {
    if (usuario.rol !== ROLES.ASESOR) throw AppError.sinPermiso('El historial es solo para asesores.');
    const cliente = await usuariosRepo.buscarPorId(idCliente);
    if (!cliente || cliente.rol !== ROLES.CLIENTE) throw AppError.noEncontrado('No existe ese cliente.');
    const solicitudes = await solicitudesRepo.listarPorCliente(idCliente);
    return {
      cliente: { id: cliente.id, nombre: cliente.nombre, email: cliente.email, telefono: cliente.telefono || null },
      solicitudes
    };
  }

  return { crear, listar, obtenerDetalle, historialDelCliente };
}

module.exports = { crearSolicitudesService, validarSolicitud };
