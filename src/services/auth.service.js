// Registro, inicio de sesión y verificación del token.
// Las contraseñas se guardan encriptadas con bcrypt: en la base nunca queda el texto original.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { esTexto, esTextoValido, esEmail } = require('../utils/validaciones');
const {
  ROLES,
  NOMBRE_LARGO_MAXIMO,
  EMAIL_LARGO_MAXIMO,
  TELEFONO_LARGO_MAXIMO,
  AGENCIA_LARGO_MAXIMO,
  CONTRASENA_LARGO_MINIMO,
  CONTRASENA_LARGO_MAXIMO,
  BCRYPT_RONDAS,
  TOKEN_DURACION
} = require('../config/reglas');

// Devuelve el mensaje del primer error que encuentra, o null si los datos están bien.
function validarRegistro(datos) {
  if (!esTextoValido(datos.nombre, NOMBRE_LARGO_MAXIMO)) {
    return `El nombre es obligatorio y puede tener hasta ${NOMBRE_LARGO_MAXIMO} caracteres.`;
  }
  if (!esEmail(datos.email, EMAIL_LARGO_MAXIMO)) {
    return 'El email no es válido.';
  }
  if (!esTexto(datos.contrasena) || datos.contrasena.length < CONTRASENA_LARGO_MINIMO || datos.contrasena.length > CONTRASENA_LARGO_MAXIMO) {
    return `La contraseña tiene que tener entre ${CONTRASENA_LARGO_MINIMO} y ${CONTRASENA_LARGO_MAXIMO} caracteres.`;
  }
  if (datos.rol !== ROLES.CLIENTE && datos.rol !== ROLES.ASESOR) {
    return 'El rol tiene que ser cliente o asesor.';
  }
  if (datos.rol === ROLES.ASESOR && !esTextoValido(datos.agencia, AGENCIA_LARGO_MAXIMO)) {
    return 'El asesor tiene que indicar de qué agencia viene.';
  }
  if (datos.telefono !== undefined && datos.telefono !== '' && !esTextoValido(datos.telefono, TELEFONO_LARGO_MAXIMO)) {
    return `El teléfono puede tener hasta ${TELEFONO_LARGO_MAXIMO} caracteres.`;
  }
  return null;
}

// Lo que se puede mostrar de un usuario (nunca la contraseña).
function datosPublicos(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    agencia: usuario.agencia || null
  };
}

function crearAuthService({ usuariosRepo, jwtSecreto }) {
  function firmarToken(usuario) {
    return jwt.sign({ sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, jwtSecreto, {
      expiresIn: TOKEN_DURACION
    });
  }

  async function registrar(datos = {}) {
    const error = validarRegistro(datos);
    if (error) throw AppError.datosInvalidos(error);

    const email = datos.email.trim().toLowerCase();
    if (await usuariosRepo.buscarPorEmail(email)) {
      throw new AppError(409, 'EMAIL_EN_USO', 'Ya hay una cuenta con ese email.');
    }

    const usuario = await usuariosRepo.crear({
      nombre: datos.nombre.trim(),
      email,
      contrasenaHash: await bcrypt.hash(datos.contrasena, BCRYPT_RONDAS),
      telefono: esTexto(datos.telefono) && datos.telefono.trim() !== '' ? datos.telefono.trim() : null,
      rol: datos.rol,
      agencia: datos.rol === ROLES.ASESOR ? datos.agencia.trim() : null
    });
    return { usuario: datosPublicos(usuario), token: firmarToken(usuario) };
  }

  async function iniciarSesion(datos = {}) {
    if (!esTexto(datos.email) || !esTexto(datos.contrasena)) {
      throw AppError.datosInvalidos('Completá el email y la contraseña.');
    }
    const usuario = await usuariosRepo.buscarPorEmail(datos.email.trim().toLowerCase());
    const coincide = usuario ? await bcrypt.compare(datos.contrasena, usuario.contrasena_hash) : false;
    // Mismo mensaje si no existe el email o si la contraseña está mal: no damos pistas.
    if (!coincide) throw new AppError(401, 'CREDENCIALES_INVALIDAS', 'El email o la contraseña no son correctos.');
    return { usuario: datosPublicos(usuario), token: firmarToken(usuario) };
  }

  // Devuelve { id, rol, nombre } si el token es válido. Si no, error 401.
  function verificarToken(token) {
    try {
      const datos = jwt.verify(token, jwtSecreto);
      return { id: datos.sub, rol: datos.rol, nombre: datos.nombre };
    } catch {
      throw AppError.noAutenticado('Tu sesión venció o no es válida. Volvé a iniciar sesión.');
    }
  }

  async function obtenerPerfil(id) {
    const usuario = await usuariosRepo.buscarPorId(id);
    if (!usuario) throw AppError.noAutenticado('Tu usuario ya no existe. Volvé a iniciar sesión.');
    return datosPublicos(usuario);
  }

  return { registrar, iniciarSesion, verificarToken, obtenerPerfil };
}

module.exports = { crearAuthService, validarRegistro };
