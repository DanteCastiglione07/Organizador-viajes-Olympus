// El id que viene en la URL tiene que ser un entero positivo. Si no, ni se consulta la base.
const AppError = require('../utils/AppError');
const { aId } = require('../utils/validaciones');

function leerId(valor) {
  const id = aId(valor);
  if (id === null) throw AppError.datosInvalidos('El id tiene que ser un número entero positivo.');
  return id;
}

module.exports = { leerId };
