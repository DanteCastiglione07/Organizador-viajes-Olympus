// Manejo de errores en un solo lugar: cualquier error termina en una respuesta JSON con la misma forma
// { error: { codigo, mensaje } }. Ningún error deja caído al servidor.
const AppError = require('../utils/AppError');

// Express 4 no atrapa los errores de las funciones async. Este envoltorio los manda al manejador.
// Antes, un dato armado a propósito hacía saltar un error fuera del try y se apagaba el servidor.
function manejarAsync(funcion) {
  return (req, res, next) => Promise.resolve(funcion(req, res, next)).catch(next);
}

function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: { codigo: 'RUTA_NO_ENCONTRADA', mensaje: `No existe ${req.method} ${req.path}` } });
}

// eslint-disable-next-line no-unused-vars
function manejarErrores(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { codigo: error.codigo, mensaje: error.message } });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { codigo: 'JSON_INVALIDO', mensaje: 'Lo que se mandó no es un JSON válido.' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { codigo: 'DATOS_DEMASIADO_GRANDES', mensaje: 'Lo que se mandó es demasiado grande.' } });
  }
  // Error inesperado: se registra completo en la consola, pero al usuario no se le muestran detalles internos.
  console.error(error);
  return res.status(500).json({
    error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado. Si sigue pasando, avisale a la agencia.' }
  });
}

module.exports = { manejarAsync, rutaNoEncontrada, manejarErrores };
