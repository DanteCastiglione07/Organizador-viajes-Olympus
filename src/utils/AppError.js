// Error "esperado" del negocio: trae el código HTTP y un código legible para el frontend.
// El manejador de errores lo convierte siempre en la misma forma de respuesta JSON.
class AppError extends Error {
  constructor(status, codigo, mensaje) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
  }

  static datosInvalidos(mensaje) {
    return new AppError(400, 'DATOS_INVALIDOS', mensaje);
  }

  static noAutenticado(mensaje = 'Tenés que iniciar sesión.') {
    return new AppError(401, 'NO_AUTENTICADO', mensaje);
  }

  static sinPermiso(mensaje = 'No tenés permiso para hacer esto.') {
    return new AppError(403, 'SIN_PERMISO', mensaje);
  }

  static noEncontrado(mensaje) {
    return new AppError(404, 'NO_ENCONTRADO', mensaje);
  }

  static conflicto(mensaje) {
    return new AppError(409, 'ESTADO_INVALIDO', mensaje);
  }
}

module.exports = AppError;
