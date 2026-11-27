// Único lugar donde están las consultas SQL de las solicitudes. Siempre con parámetros (?):
// lo que escribe el usuario nunca se pega dentro del texto de la consulta.
const { PAGINA_LIMITE_MAXIMO } = require('../config/reglas');

const COLUMNAS = `
  s.id, s.id_cliente, u.nombre AS cliente_nombre, u.email AS cliente_email,
  s.destino, s.fecha_salida, s.fecha_regreso, s.pasajeros, s.presupuesto,
  s.preferencias, s.estado, s.fecha_creacion`;

const DESDE = 'FROM solicitudes s JOIN usuarios u ON u.id = s.id_cliente';

// MySQL devuelve los DECIMAL como texto: los pasamos a número.
function aSolicitud(fila) {
  return { ...fila, presupuesto: Number(fila.presupuesto) };
}

// En un LIKE, el % y el _ son comodines: si el usuario los escribe, se buscan como texto común.
function escaparLike(texto) {
  return texto.replace(/[\\%_]/g, (caracter) => `\\${caracter}`);
}

function armarCondiciones({ idCliente, estado, destino, cliente, desde, hasta }) {
  const condiciones = [];
  const valores = [];
  if (idCliente !== undefined) {
    condiciones.push('s.id_cliente = ?');
    valores.push(idCliente);
  }
  if (estado) {
    condiciones.push('s.estado = ?');
    valores.push(estado);
  }
  if (destino) {
    condiciones.push('s.destino LIKE ?');
    valores.push(`%${escaparLike(destino)}%`);
  }
  if (cliente) {
    condiciones.push('(u.nombre LIKE ? OR u.email LIKE ?)');
    valores.push(`%${escaparLike(cliente)}%`, `%${escaparLike(cliente)}%`);
  }
  if (desde) {
    condiciones.push('s.fecha_salida >= ?');
    valores.push(desde);
  }
  if (hasta) {
    condiciones.push('s.fecha_salida <= ?');
    valores.push(hasta);
  }
  return { donde: condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '', valores };
}

function crearSolicitudesRepository(pool) {
  async function buscarPorId(id) {
    const [filas] = await pool.query(`SELECT ${COLUMNAS} ${DESDE} WHERE s.id = ?`, [id]);
    return filas[0] ? aSolicitud(filas[0]) : null;
  }

  async function crear({ idCliente, destino, fecha_salida, fecha_regreso, pasajeros, presupuesto, preferencias }) {
    const [resultado] = await pool.query(
      `INSERT INTO solicitudes
         (id_cliente, destino, fecha_salida, fecha_regreso, pasajeros, presupuesto, preferencias)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [idCliente, destino, fecha_salida, fecha_regreso, pasajeros, presupuesto, preferencias]
    );
    return buscarPorId(resultado.insertId);
  }

  // Listado paginado con filtros. Devuelve la página pedida y el total, para armar la paginación.
  async function listar({ limite, offset, ...filtros }) {
    const { donde, valores } = armarCondiciones(filtros);
    const [filas] = await pool.query(
      `SELECT ${COLUMNAS} ${DESDE} ${donde} ORDER BY s.fecha_creacion DESC, s.id DESC LIMIT ? OFFSET ?`,
      [...valores, limite, offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total ${DESDE} ${donde}`, valores);
    return { filas: filas.map(aSolicitud), total: Number(total) };
  }

  // Historial de un cliente para el asesor, con cuántas propuestas tuvo cada solicitud.
  async function listarPorCliente(idCliente) {
    const [filas] = await pool.query(
      `SELECT s.id, s.destino, s.fecha_salida, s.fecha_regreso, s.pasajeros, s.presupuesto, s.estado,
              s.fecha_creacion, COUNT(p.id) AS cantidad_propuestas
       FROM solicitudes s
       LEFT JOIN propuestas p ON p.id_solicitud = s.id
       WHERE s.id_cliente = ?
       GROUP BY s.id
       ORDER BY s.fecha_creacion DESC, s.id DESC
       LIMIT ?`,
      [idCliente, PAGINA_LIMITE_MAXIMO]
    );
    return filas.map((fila) => ({ ...aSolicitud(fila), cantidad_propuestas: Number(fila.cantidad_propuestas) }));
  }

  return { buscarPorId, crear, listar, listarPorCliente };
}

module.exports = { crearSolicitudesRepository, escaparLike };
