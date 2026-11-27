// Reloj inyectable: el código le pide la hora al reloj en vez de usar new Date() directamente.
// En producción se usa el reloj del sistema. En los tests se usa un reloj fijo, así se puede
// probar, por ejemplo, qué pasa a las 22:00 de Argentina, cuando en UTC ya es el día siguiente.
const { ZONA_HORARIA } = require('../config/reglas');

function crearRelojDelSistema() {
  return { ahora: () => new Date() };
}

function crearRelojFijo(fechaHoraIso) {
  let actual = new Date(fechaHoraIso);
  return {
    ahora: () => new Date(actual.getTime()),
    avanzar(milisegundos) {
      actual = new Date(actual.getTime() + milisegundos);
    }
  };
}

// Partes de la fecha y hora en Argentina, sin depender de la zona horaria del servidor.
function partesEnArgentina(fecha) {
  const formato = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
  const partes = {};
  for (const { type, value } of formato.formatToParts(fecha)) partes[type] = value;
  return partes;
}

// "2027-07-12": el día de hoy en Argentina.
function hoyEnArgentina(reloj) {
  const { year, month, day } = partesEnArgentina(reloj.ahora());
  return `${year}-${month}-${day}`;
}

// "2027-07-12 22:15:00": fecha y hora de Argentina, como la guarda MySQL en un DATETIME.
function ahoraEnArgentina(reloj) {
  const { year, month, day, hour, minute, second } = partesEnArgentina(reloj.ahora());
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

module.exports = { crearRelojDelSistema, crearRelojFijo, hoyEnArgentina, ahoraEnArgentina };
