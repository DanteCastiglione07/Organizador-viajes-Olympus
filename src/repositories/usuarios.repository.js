// Único lugar donde están las consultas SQL de los usuarios. Siempre con parámetros (?).
const AppError = require('../utils/AppError');

const COLUMNAS = 'id, nombre, email, contrasena_hash, telefono, rol, agencia, fecha_registro';

function crearUsuariosRepository(pool) {
  async function buscarPorId(id) {
    const [filas] = await pool.query(`SELECT ${COLUMNAS} FROM usuarios WHERE id = ?`, [id]);
    return filas[0] || null;
  }

  async function buscarPorEmail(email) {
    const [filas] = await pool.query(`SELECT ${COLUMNAS} FROM usuarios WHERE email = ?`, [email]);
    return filas[0] || null;
  }

  async function crear({ nombre, email, contrasenaHash, telefono, rol, agencia }) {
    try {
      const [resultado] = await pool.query(
        'INSERT INTO usuarios (nombre, email, contrasena_hash, telefono, rol, agencia) VALUES (?, ?, ?, ?, ?, ?)',
        [nombre, email, contrasenaHash, telefono, rol, agencia]
      );
      return buscarPorId(resultado.insertId);
    } catch (error) {
      // Dos registros con el mismo email al mismo tiempo: la base frena el segundo.
      if (error.code === 'ER_DUP_ENTRY') throw new AppError(409, 'EMAIL_EN_USO', 'Ya hay una cuenta con ese email.');
      throw error;
    }
  }

  return { buscarPorId, buscarPorEmail, crear };
}

module.exports = { crearUsuariosRepository };
