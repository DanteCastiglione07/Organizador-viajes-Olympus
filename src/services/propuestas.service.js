// Reglas de negocio de las propuestas: el asesor arma, edita y envía; el cliente acepta o pide cambios.
// El total lo calcula siempre el servidor, nunca el navegador.
const AppError = require('../utils/AppError');
const { ahoraEnArgentina } = require('../utils/reloj');
const { esTexto, esTextoValido, diasEntre, sumarDias, aEntero, aMonto, sumarMontos } = require('../utils/validaciones');
const {
  ESTADOS_SOLICITUD,
  ESTADOS_PROPUESTA,
  DINERO_MAXIMO,
  ACTIVIDADES_LARGO_MAXIMO,
  ALOJAMIENTO_LARGO_MAXIMO,
  COMENTARIO_LARGO_MAXIMO
} = require('../config/reglas');

const COSTOS = [
  { campo: 'costo_vuelo', nombre: 'los vuelos' },
  { campo: 'costo_alojamiento', nombre: 'el alojamiento' },
  { campo: 'costo_actividades', nombre: 'las actividades' }
];

// Cantidad de días del viaje, contando el de salida y el de regreso.
function cantidadDeDias(solicitud) {
  return diasEntre(solicitud.fecha_salida, solicitud.fecha_regreso) + 1;
}

// Devuelve el mensaje del primer error que encuentra, o null si la propuesta está bien.
function validarPropuesta(datos, solicitud) {
  for (const { campo, nombre } of COSTOS) {
    if (aMonto(datos[campo], 0, DINERO_MAXIMO) === null) {
      return `El costo de ${nombre} tiene que ser un monto de $0 o más, con hasta 2 decimales.`;
    }
  }
  const total = sumarMontos(COSTOS.map(({ campo }) => aMonto(datos[campo], 0, DINERO_MAXIMO)));
  if (total > DINERO_MAXIMO) return 'El total es más grande de lo que se puede guardar.';

  const maximoDias = cantidadDeDias(solicitud);
  if (!Array.isArray(datos.dias) || datos.dias.length === 0 || datos.dias.length > maximoDias) {
    return `El itinerario tiene que tener entre 1 y ${maximoDias} días.`;
  }
  const vistos = new Set();
  for (const dia of datos.dias) {
    const numero = dia && typeof dia === 'object' ? aEntero(dia.numero_dia, 1, maximoDias) : null;
    if (numero === null) return `Cada día tiene que tener un número entre 1 y ${maximoDias}.`;
    if (vistos.has(numero)) return `El día ${numero} está repetido.`;
    vistos.add(numero);
    if (!esTextoValido(dia.actividades, ACTIVIDADES_LARGO_MAXIMO)) {
      return `Completá las actividades del día ${numero} (hasta ${ACTIVIDADES_LARGO_MAXIMO} caracteres).`;
    }
    const hayAlojamiento = dia.alojamiento !== undefined && dia.alojamiento !== null && dia.alojamiento !== '';
    if (hayAlojamiento && !esTextoValido(dia.alojamiento, ALOJAMIENTO_LARGO_MAXIMO)) {
      return `El alojamiento del día ${numero} puede tener hasta ${ALOJAMIENTO_LARGO_MAXIMO} caracteres.`;
    }
  }
  return null;
}

// La fecha de cada día la calcula el servidor a partir de la salida: no se confía en la del navegador.
function normalizarPropuesta(datos, solicitud) {
  const costos = {};
  for (const { campo } of COSTOS) costos[campo] = aMonto(datos[campo], 0, DINERO_MAXIMO);
  const dias = datos.dias
    .map((dia) => {
      const numero = aEntero(dia.numero_dia, 1, cantidadDeDias(solicitud));
      return {
        numero_dia: numero,
        fecha: sumarDias(solicitud.fecha_salida, numero - 1),
        actividades: dia.actividades.trim(),
        alojamiento: esTexto(dia.alojamiento) && dia.alojamiento.trim() !== '' ? dia.alojamiento.trim() : null
      };
    })
    .sort((a, b) => a.numero_dia - b.numero_dia);
  return {
    ...costos,
    total: sumarMontos(Object.values(costos)),
    generada_con_ia: datos.generada_con_ia === true,
    dias
  };
}

function crearPropuestasService({ solicitudesRepo, propuestasRepo, reloj, ia }) {
  async function buscarSolicitud(idSolicitud) {
    const solicitud = await solicitudesRepo.buscarPorId(idSolicitud);
    if (!solicitud) throw AppError.noEncontrado('No existe esa solicitud.');
    return solicitud;
  }

  async function buscarPropuesta(idPropuesta) {
    const propuesta = await propuestasRepo.buscarPorId(idPropuesta);
    if (!propuesta) throw AppError.noEncontrado('No existe esa propuesta.');
    return propuesta;
  }

  // El asesor solo puede trabajar sobre solicitudes que esperan una propuesta.
  function verificarQueSePuedePreparar(solicitud) {
    if (solicitud.estado === ESTADOS_SOLICITUD.ENVIADA) {
      throw AppError.conflicto('Ya hay una propuesta enviada: hay que esperar la respuesta del cliente.');
    }
    if (solicitud.estado === ESTADOS_SOLICITUD.ACEPTADA) {
      throw AppError.conflicto('El cliente ya aceptó una propuesta para esta solicitud.');
    }
  }

  function verificarBorrador(propuesta, accion) {
    if (propuesta.estado !== ESTADOS_PROPUESTA.BORRADOR) {
      throw AppError.conflicto(`Solo se puede ${accion} una propuesta que todavía no se envió.`);
    }
  }

  function conAviso(propuesta, solicitud) {
    return { ...propuesta, supera_presupuesto: propuesta.total > solicitud.presupuesto };
  }

  async function crearBorrador(asesor, idSolicitud, datos = {}) {
    const solicitud = await buscarSolicitud(idSolicitud);
    verificarQueSePuedePreparar(solicitud);
    const anteriores = await propuestasRepo.listarPorSolicitud(idSolicitud);
    if (anteriores.some((propuesta) => propuesta.estado === ESTADOS_PROPUESTA.BORRADOR)) {
      throw AppError.conflicto('Ya hay un borrador para esta solicitud: editalo en vez de crear otro.');
    }
    const error = validarPropuesta(datos, solicitud);
    if (error) throw AppError.datosInvalidos(error);

    const version = anteriores.reduce((mayor, propuesta) => Math.max(mayor, propuesta.version), 0) + 1;
    const propuesta = await propuestasRepo.crearBorrador({
      idSolicitud,
      idAsesor: asesor.id,
      version,
      ...normalizarPropuesta(datos, solicitud),
      estadoSolicitud: ESTADOS_SOLICITUD.EN_PREPARACION
    });
    return conAviso(propuesta, solicitud);
  }

  async function editarBorrador(asesor, idPropuesta, datos = {}) {
    const propuesta = await buscarPropuesta(idPropuesta);
    verificarBorrador(propuesta, 'editar');
    const solicitud = await buscarSolicitud(propuesta.id_solicitud);
    const error = validarPropuesta(datos, solicitud);
    if (error) throw AppError.datosInvalidos(error);
    const actualizada = await propuestasRepo.actualizarBorrador(idPropuesta, normalizarPropuesta(datos, solicitud));
    return conAviso(actualizada, solicitud);
  }

  async function eliminarBorrador(asesor, idPropuesta) {
    const propuesta = await buscarPropuesta(idPropuesta);
    verificarBorrador(propuesta, 'eliminar');
    const otras = (await propuestasRepo.listarPorSolicitud(propuesta.id_solicitud)).filter((p) => p.id !== propuesta.id);
    await propuestasRepo.eliminarBorrador(idPropuesta, {
      idSolicitud: propuesta.id_solicitud,
      // Si era la única propuesta, la solicitud vuelve a estar "nueva".
      estadoSolicitud: otras.length > 0 ? ESTADOS_SOLICITUD.EN_PREPARACION : ESTADOS_SOLICITUD.NUEVA
    });
  }

  // Recién acá la propuesta le llega al cliente.
  async function enviar(asesor, idPropuesta) {
    const propuesta = await buscarPropuesta(idPropuesta);
    verificarBorrador(propuesta, 'enviar');
    const solicitud = await buscarSolicitud(propuesta.id_solicitud);
    const enviada = await propuestasRepo.cambiarEstado(idPropuesta, {
      estadoAnterior: ESTADOS_PROPUESTA.BORRADOR,
      estado: ESTADOS_PROPUESTA.ENVIADA,
      fechaEnvio: ahoraEnArgentina(reloj),
      idSolicitud: solicitud.id,
      estadoSolicitud: ESTADOS_SOLICITUD.ENVIADA
    });
    return conAviso(enviada, solicitud);
  }

  // El cliente solo puede responder propuestas enviadas de sus propias solicitudes.
  async function buscarPropuestaParaResponder(cliente, idPropuesta) {
    const propuesta = await buscarPropuesta(idPropuesta);
    const solicitud = await buscarSolicitud(propuesta.id_solicitud);
    if (solicitud.id_cliente !== cliente.id) throw AppError.sinPermiso('Esa propuesta es de otro cliente.');
    if (propuesta.estado === ESTADOS_PROPUESTA.BORRADOR) throw AppError.noEncontrado('No existe esa propuesta.');
    if (propuesta.estado !== ESTADOS_PROPUESTA.ENVIADA) {
      throw AppError.conflicto('Esta propuesta ya fue respondida.');
    }
    return { propuesta, solicitud };
  }

  async function aceptar(cliente, idPropuesta) {
    const { solicitud } = await buscarPropuestaParaResponder(cliente, idPropuesta);
    const aceptada = await propuestasRepo.cambiarEstado(idPropuesta, {
      estadoAnterior: ESTADOS_PROPUESTA.ENVIADA,
      estado: ESTADOS_PROPUESTA.ACEPTADA,
      idSolicitud: solicitud.id,
      estadoSolicitud: ESTADOS_SOLICITUD.ACEPTADA
    });
    return conAviso(aceptada, solicitud);
  }

  async function pedirCambios(cliente, idPropuesta, datos = {}) {
    const { solicitud } = await buscarPropuestaParaResponder(cliente, idPropuesta);
    if (!esTextoValido(datos.comentario, COMENTARIO_LARGO_MAXIMO)) {
      throw AppError.datosInvalidos(`Contale al asesor qué querés cambiar (hasta ${COMENTARIO_LARGO_MAXIMO} caracteres).`);
    }
    const conCambios = await propuestasRepo.cambiarEstado(idPropuesta, {
      estadoAnterior: ESTADOS_PROPUESTA.ENVIADA,
      estado: ESTADOS_PROPUESTA.CAMBIOS_PEDIDOS,
      comentario: datos.comentario.trim(),
      idSolicitud: solicitud.id,
      estadoSolicitud: ESTADOS_SOLICITUD.EN_PREPARACION
    });
    return conAviso(conCambios, solicitud);
  }

  // La IA sugiere actividades por día. No se guarda nada: el asesor revisa, edita y recién ahí guarda.
  async function generarBorradorConIA(asesor, idSolicitud) {
    const solicitud = await buscarSolicitud(idSolicitud);
    verificarQueSePuedePreparar(solicitud);
    const anteriores = await propuestasRepo.listarPorSolicitud(idSolicitud);
    const ultimoComentario = anteriores.map((propuesta) => propuesta.comentario_cliente).filter(Boolean).pop() || '';

    const dias = await ia.sugerirItinerario({
      destino: solicitud.destino,
      preferencias: solicitud.preferencias,
      pasajeros: solicitud.pasajeros,
      cantidadDias: cantidadDeDias(solicitud),
      comentarioCliente: ultimoComentario
    });
    return {
      generada_con_ia: true,
      dias: dias.map((dia) => ({ ...dia, fecha: sumarDias(solicitud.fecha_salida, dia.numero_dia - 1) }))
    };
  }

  return { crearBorrador, editarBorrador, eliminarBorrador, enviar, aceptar, pedirCambios, generarBorradorConIA };
}

module.exports = { crearPropuestasService, validarPropuesta, cantidadDeDias };
