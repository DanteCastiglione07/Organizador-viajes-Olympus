// Lee ?pagina= y ?limite= de la URL. Si no vienen, usa los valores por defecto;
// si piden más del máximo, se usa el máximo. Así ningún listado trae la tabla entera.
const AppError = require('./AppError');
const { aEntero } = require('./validaciones');
const { PAGINA_LIMITE_POR_DEFECTO, PAGINA_LIMITE_MAXIMO } = require('../config/reglas');

function leerPaginacion(consulta = {}) {
  const pagina = consulta.pagina === undefined ? 1 : aEntero(consulta.pagina, 1, Number.MAX_SAFE_INTEGER);
  const limitePedido = consulta.limite === undefined
    ? PAGINA_LIMITE_POR_DEFECTO
    : aEntero(consulta.limite, 1, Number.MAX_SAFE_INTEGER);

  if (pagina === null) throw AppError.datosInvalidos('La página tiene que ser un número entero mayor a 0.');
  if (limitePedido === null) throw AppError.datosInvalidos('El límite tiene que ser un número entero mayor a 0.');

  const limite = Math.min(limitePedido, PAGINA_LIMITE_MAXIMO);
  return { pagina, limite, offset: (pagina - 1) * limite };
}

module.exports = { leerPaginacion };
