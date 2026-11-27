// Único lugar donde están las consultas SQL de las propuestas y los días del itinerario.
// Los cambios que tocan más de una tabla van en una transacción: o se guarda todo o no se guarda nada.
const AppError = require('../utils/AppError');

const COLUMNAS = `id, id_solicitud, id_asesor, version, costo_vuelo, costo_alojamiento,
  costo_actividades, total, generada_con_ia, estado, comentario_cliente, fecha_envio, fecha_creacion`;

function aPropuesta(fila, dias) {
  return {
    ...fila,
    costo_vuelo: Number(fila.costo_vuelo),
    costo_alojamiento: Number(fila.costo_alojamiento),
    costo_actividades: Number(fila.costo_actividades),
    total: Number(fila.total),
    generada_con_ia: Boolean(fila.generada_con_ia),
    dias
  };
}

function crearPropuestasRepository(pool) {
  async function enTransaccion(trabajo) {
    const conexion = await pool.getConnection();
    try {
      await conexion.beginTransaction();
      const resultado = await trabajo(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      if (error.code === 'ER_DUP_ENTRY') {
        throw AppError.conflicto('Otro asesor guardó una propuesta al mismo tiempo. Recargá y probá de nuevo.');
      }
      throw error;
    } finally {
      conexion.release();
    }
  }

  async function diasDe(idsPropuestas) {
    if (idsPropuestas.length === 0) return [];
    const [filas] = await pool.query(
      `SELECT id_propuesta, numero_dia, fecha, actividades, alojamiento
       FROM dias_itinerario WHERE id_propuesta IN (?) ORDER BY id_propuesta, numero_dia`,
      [idsPropuestas]
    );
    return filas;
  }

  async function conDias(filas) {
    const dias = await diasDe(filas.map((fila) => fila.id));
    return filas.map((fila) =>
      aPropuesta(
        fila,
        dias
          .filter((dia) => dia.id_propuesta === fila.id)
          .map(({ numero_dia, fecha, actividades, alojamiento }) => ({ numero_dia, fecha, actividades, alojamiento }))
      )
    );
  }

  async function buscarPorId(id) {
    const [filas] = await pool.query(`SELECT ${COLUMNAS} FROM propuestas WHERE id = ?`, [id]);
    return filas[0] ? (await conDias(filas))[0] : null;
  }

  async function listarPorSolicitud(idSolicitud) {
    const [filas] = await pool.query(
      `SELECT ${COLUMNAS} FROM propuestas WHERE id_solicitud = ? ORDER BY version`,
      [idSolicitud]
    );
    return conDias(filas);
  }

  async function insertarDias(conexion, idPropuesta, dias) {
    await conexion.query(
      'INSERT INTO dias_itinerario (id_propuesta, numero_dia, fecha, actividades, alojamiento) VALUES ?',
      [dias.map((dia) => [idPropuesta, dia.numero_dia, dia.fecha, dia.actividades, dia.alojamiento])]
    );
  }

  async function actualizarEstadoSolicitud(conexion, idSolicitud, estado) {
    await conexion.query('UPDATE solicitudes SET estado = ? WHERE id = ?', [estado, idSolicitud]);
  }

  async function crearBorrador(datos) {
    const id = await enTransaccion(async (conexion) => {
      const [resultado] = await conexion.query(
        `INSERT INTO propuestas
           (id_solicitud, id_asesor, version, costo_vuelo, costo_alojamiento, costo_actividades, total, generada_con_ia)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          datos.idSolicitud,
          datos.idAsesor,
          datos.version,
          datos.costo_vuelo,
          datos.costo_alojamiento,
          datos.costo_actividades,
          datos.total,
          datos.generada_con_ia
        ]
      );
      await insertarDias(conexion, resultado.insertId, datos.dias);
      await actualizarEstadoSolicitud(conexion, datos.idSolicitud, datos.estadoSolicitud);
      return resultado.insertId;
    });
    return buscarPorId(id);
  }

  async function actualizarBorrador(id, datos) {
    await enTransaccion(async (conexion) => {
      const [resultado] = await conexion.query(
        `UPDATE propuestas
         SET costo_vuelo = ?, costo_alojamiento = ?, costo_actividades = ?, total = ?, generada_con_ia = ?
         WHERE id = ? AND estado = 'borrador'`,
        [datos.costo_vuelo, datos.costo_alojamiento, datos.costo_actividades, datos.total, datos.generada_con_ia, id]
      );
      if (resultado.affectedRows === 0) throw AppError.conflicto('La propuesta ya no es un borrador.');
      await conexion.query('DELETE FROM dias_itinerario WHERE id_propuesta = ?', [id]);
      await insertarDias(conexion, id, datos.dias);
    });
    return buscarPorId(id);
  }

  async function eliminarBorrador(id, { idSolicitud, estadoSolicitud }) {
    await enTransaccion(async (conexion) => {
      // Los días se borran solos por el ON DELETE CASCADE de la tabla.
      const [resultado] = await conexion.query("DELETE FROM propuestas WHERE id = ? AND estado = 'borrador'", [id]);
      if (resultado.affectedRows === 0) throw AppError.conflicto('La propuesta ya no es un borrador.');
      await actualizarEstadoSolicitud(conexion, idSolicitud, estadoSolicitud);
    });
  }

  // Cambia el estado de la propuesta y el de su solicitud juntos.
  // "estadoAnterior" evita que dos personas cambien la misma propuesta al mismo tiempo.
  async function cambiarEstado(id, { estadoAnterior, estado, fechaEnvio = null, comentario = null, idSolicitud, estadoSolicitud }) {
    await enTransaccion(async (conexion) => {
      const [resultado] = await conexion.query(
        `UPDATE propuestas
         SET estado = ?, fecha_envio = COALESCE(?, fecha_envio), comentario_cliente = COALESCE(?, comentario_cliente)
         WHERE id = ? AND estado = ?`,
        [estado, fechaEnvio, comentario, id, estadoAnterior]
      );
      if (resultado.affectedRows === 0) throw AppError.conflicto('La propuesta cambió mientras tanto. Recargá la página.');
      await actualizarEstadoSolicitud(conexion, idSolicitud, estadoSolicitud);
    });
    return buscarPorId(id);
  }

  return { buscarPorId, listarPorSolicitud, crearBorrador, actualizarBorrador, eliminarBorrador, cambiarEstado };
}

module.exports = { crearPropuestasRepository };
