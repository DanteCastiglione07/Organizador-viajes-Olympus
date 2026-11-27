// Repositorios "de mentira" que guardan todo en memoria, con la misma forma que los de MySQL.
// Sirven para que npm test corra sin XAMPP. Los repositorios reales se prueban aparte con npm run test:db.
// La demo sin servidor (carpeta demo/) también los usa: arranca con lo que guardó el navegador
// (estadoGuardado) y después de cada cambio guarda lo que devuelve exportarEstado().
const AppError = require('../../src/utils/AppError');

function crearRepositoriosEnMemoria(estadoGuardado = null) {
  let tablas = { usuarios: [], solicitudes: [], propuestas: [], dias: [] };
  const siguienteId = { usuarios: 1, solicitudes: 1, propuestas: 1 };
  let reloj = 0; // simula fecha_creacion creciente, para ordenar igual que la base
  if (estadoGuardado) {
    tablas = structuredClone(estadoGuardado.tablas);
    Object.assign(siguienteId, estadoGuardado.siguienteId);
    reloj = estadoGuardado.reloj;
  }
  const exportarEstado = () => structuredClone({ tablas, siguienteId, reloj });

  const copia = (objeto) => structuredClone(objeto);
  const contiene = (texto, buscado) => texto.toLowerCase().includes(buscado.toLowerCase());

  // ---------- usuarios ----------
  const usuariosRepo = {
    async buscarPorId(id) {
      const usuario = tablas.usuarios.find((u) => u.id === id);
      return usuario ? copia(usuario) : null;
    },
    async buscarPorEmail(email) {
      const usuario = tablas.usuarios.find((u) => u.email === email);
      return usuario ? copia(usuario) : null;
    },
    async crear({ nombre, email, contrasenaHash, telefono, rol, agencia }) {
      if (tablas.usuarios.some((u) => u.email === email)) {
        throw new AppError(409, 'EMAIL_EN_USO', 'Ya hay una cuenta con ese email.');
      }
      const usuario = { id: siguienteId.usuarios++, nombre, email, contrasena_hash: contrasenaHash, telefono, rol, agencia };
      tablas.usuarios.push(usuario);
      return copia(usuario);
    }
  };

  // ---------- solicitudes ----------
  function conCliente(solicitud) {
    const cliente = tablas.usuarios.find((u) => u.id === solicitud.id_cliente);
    const { orden, ...resto } = solicitud;
    return copia({ ...resto, cliente_nombre: cliente.nombre, cliente_email: cliente.email });
  }

  const solicitudesRepo = {
    async buscarPorId(id) {
      const solicitud = tablas.solicitudes.find((s) => s.id === id);
      return solicitud ? conCliente(solicitud) : null;
    },
    async crear({ idCliente, ...datos }) {
      const solicitud = { id: siguienteId.solicitudes++, id_cliente: idCliente, ...datos, estado: 'nueva', orden: reloj++ };
      tablas.solicitudes.push(solicitud);
      return conCliente(solicitud);
    },
    async listar({ idCliente, estado, destino, cliente, desde, hasta, limite, offset }) {
      const filtradas = tablas.solicitudes
        .filter((s) => idCliente === undefined || s.id_cliente === idCliente)
        .filter((s) => !estado || s.estado === estado)
        .filter((s) => !destino || contiene(s.destino, destino))
        .filter((s) => {
          if (!cliente) return true;
          const u = tablas.usuarios.find((usuario) => usuario.id === s.id_cliente);
          return contiene(u.nombre, cliente) || contiene(u.email, cliente);
        })
        .filter((s) => !desde || s.fecha_salida >= desde)
        .filter((s) => !hasta || s.fecha_salida <= hasta)
        .sort((a, b) => b.orden - a.orden || b.id - a.id);
      return { filas: filtradas.slice(offset, offset + limite).map(conCliente), total: filtradas.length };
    },
    async listarPorCliente(idCliente) {
      return tablas.solicitudes
        .filter((s) => s.id_cliente === idCliente)
        .sort((a, b) => b.orden - a.orden || b.id - a.id)
        .map((s) => ({
          ...conCliente(s),
          cantidad_propuestas: tablas.propuestas.filter((p) => p.id_solicitud === s.id).length
        }));
    }
  };

  // ---------- propuestas ----------
  function conDias(propuesta) {
    const dias = tablas.dias
      .filter((d) => d.id_propuesta === propuesta.id)
      .sort((a, b) => a.numero_dia - b.numero_dia)
      .map(({ numero_dia, fecha, actividades, alojamiento }) => ({ numero_dia, fecha, actividades, alojamiento }));
    return copia({ ...propuesta, dias });
  }

  function guardarDias(idPropuesta, dias) {
    tablas.dias = tablas.dias.filter((d) => d.id_propuesta !== idPropuesta);
    for (const dia of dias) tablas.dias.push({ id_propuesta: idPropuesta, ...dia });
  }

  function cambiarEstadoSolicitud(idSolicitud, estado) {
    tablas.solicitudes.find((s) => s.id === idSolicitud).estado = estado;
  }

  function buscar(id) {
    return tablas.propuestas.find((p) => p.id === id);
  }

  const propuestasRepo = {
    async buscarPorId(id) {
      const propuesta = buscar(id);
      return propuesta ? conDias(propuesta) : null;
    },
    async listarPorSolicitud(idSolicitud) {
      return tablas.propuestas
        .filter((p) => p.id_solicitud === idSolicitud)
        .sort((a, b) => a.version - b.version)
        .map(conDias);
    },
    async crearBorrador({ idSolicitud, idAsesor, version, dias, estadoSolicitud, ...costos }) {
      if (tablas.propuestas.some((p) => p.id_solicitud === idSolicitud && p.version === version)) {
        throw AppError.conflicto('Otro asesor guardó una propuesta al mismo tiempo. Recargá y probá de nuevo.');
      }
      const propuesta = {
        id: siguienteId.propuestas++,
        id_solicitud: idSolicitud,
        id_asesor: idAsesor,
        version,
        ...costos,
        estado: 'borrador',
        comentario_cliente: null,
        fecha_envio: null
      };
      tablas.propuestas.push(propuesta);
      guardarDias(propuesta.id, dias);
      cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
      return conDias(propuesta);
    },
    async actualizarBorrador(id, { dias, ...costos }) {
      const propuesta = buscar(id);
      if (!propuesta || propuesta.estado !== 'borrador') throw AppError.conflicto('La propuesta ya no es un borrador.');
      Object.assign(propuesta, costos);
      guardarDias(id, dias);
      return conDias(propuesta);
    },
    async eliminarBorrador(id, { idSolicitud, estadoSolicitud }) {
      const propuesta = buscar(id);
      if (!propuesta || propuesta.estado !== 'borrador') throw AppError.conflicto('La propuesta ya no es un borrador.');
      tablas.propuestas = tablas.propuestas.filter((p) => p.id !== id);
      tablas.dias = tablas.dias.filter((d) => d.id_propuesta !== id);
      cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
    },
    async cambiarEstado(id, { estadoAnterior, estado, fechaEnvio = null, comentario = null, idSolicitud, estadoSolicitud }) {
      const propuesta = buscar(id);
      if (!propuesta || propuesta.estado !== estadoAnterior) {
        throw AppError.conflicto('La propuesta cambió mientras tanto. Recargá la página.');
      }
      propuesta.estado = estado;
      if (fechaEnvio) propuesta.fecha_envio = fechaEnvio;
      if (comentario) propuesta.comentario_cliente = comentario;
      cambiarEstadoSolicitud(idSolicitud, estadoSolicitud);
      return conDias(propuesta);
    }
  };

  return { usuariosRepo, solicitudesRepo, propuestasRepo, tablas, exportarEstado };
}

module.exports = { crearRepositoriosEnMemoria };
