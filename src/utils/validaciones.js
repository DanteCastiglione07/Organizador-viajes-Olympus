// Funciones chicas para revisar datos que llegan desde afuera.
// Ninguna confía en el tipo del dato: si llega un objeto donde se esperaba texto, se rechaza.

const MILISEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000;
const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_ENTERO = /^\d+$/;
const FORMATO_MONTO = /^\d+(\.\d{1,2})?$/;

function esTexto(valor) {
  return typeof valor === 'string';
}

// Texto con algo escrito (sin contar espacios) y que no se pase del largo máximo.
function esTextoValido(valor, largoMaximo) {
  return esTexto(valor) && valor.trim() !== '' && valor.trim().length <= largoMaximo;
}

// Solo acepta fechas reales con formato AAAA-MM-DD. El 30 de febrero no pasa,
// y tampoco pasan horas, barras ni formatos en inglés.
function esFechaReal(valor) {
  if (!esTexto(valor)) return false;
  const partes = FORMATO_FECHA.exec(valor);
  if (!partes) return false;
  const [anio, mes, dia] = partes.slice(1).map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

function aMilisegundosUTC(fechaTexto) {
  const [anio, mes, dia] = fechaTexto.split('-').map(Number);
  return Date.UTC(anio, mes - 1, dia);
}

// Días entre dos fechas AAAA-MM-DD (puede ser negativo si "hasta" es anterior).
function diasEntre(desde, hasta) {
  return Math.round((aMilisegundosUTC(hasta) - aMilisegundosUTC(desde)) / MILISEGUNDOS_POR_DIA);
}

function sumarDias(fechaTexto, cantidad) {
  return new Date(aMilisegundosUTC(fechaTexto) + cantidad * MILISEGUNDOS_POR_DIA).toISOString().slice(0, 10);
}

// Número entero dentro de un rango. Acepta "4" (como llega del formulario) y 4.
function aEntero(valor, minimo, maximo) {
  let numero = null;
  if (typeof valor === 'number' && Number.isInteger(valor)) numero = valor;
  if (esTexto(valor) && FORMATO_ENTERO.test(valor.trim())) numero = Number(valor.trim());
  if (numero === null || numero < minimo || numero > maximo) return null;
  return numero;
}

// Plata con hasta 2 decimales, dentro de un rango. Así 0.004 no pasa (la base lo guardaría como 0.00).
function aMonto(valor, minimo, maximo) {
  let texto = null;
  if (typeof valor === 'number' && Number.isFinite(valor)) texto = String(valor);
  if (esTexto(valor)) texto = valor.trim();
  if (texto === null || !FORMATO_MONTO.test(texto)) return null;
  const numero = Number(texto);
  if (numero < minimo || numero > maximo) return null;
  return numero;
}

// Id que viene en la URL (por ejemplo /api/solicitudes/7). Si no es un entero positivo, no sirve.
function aId(valor) {
  return aEntero(valor, 1, Number.MAX_SAFE_INTEGER);
}

function esEmail(valor, largoMaximo) {
  return esTexto(valor) && valor.trim().length <= largoMaximo && FORMATO_EMAIL.test(valor.trim());
}

// Suma de plata sin errores de coma: se hace en centavos.
function sumarMontos(montos) {
  const centavos = montos.reduce((suma, monto) => suma + Math.round(monto * 100), 0);
  return centavos / 100;
}

module.exports = {
  esTexto,
  esTextoValido,
  esFechaReal,
  diasEntre,
  sumarDias,
  aEntero,
  aMonto,
  aId,
  esEmail,
  sumarMontos
};
