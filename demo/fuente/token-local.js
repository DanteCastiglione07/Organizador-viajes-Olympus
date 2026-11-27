// Reemplazo de jsonwebtoken para la demo. En el navegador no existe el módulo crypto de Node,
// así que el token se firma con un hash simple. Alcanza para la demo porque todo queda en tu
// propio navegador; el servidor de verdad sigue usando jsonwebtoken.
// Tiene las dos funciones que usa auth.service.js, con la misma forma: sign y verify.

const SEGUNDOS_POR_UNIDAD = { s: 1, m: 60, h: 3600, d: 86400 };

function aSegundos(duracion) {
  const partes = /^(\d+)([smhd])$/.exec(String(duracion));
  return partes ? Number(partes[1]) * SEGUNDOS_POR_UNIDAD[partes[2]] : Number(duracion);
}

// Hash FNV-1a de 32 bits: no es seguro como criptografía, pero cambia si se toca una sola letra.
function hash(texto) {
  let valor = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    valor ^= texto.charCodeAt(i);
    valor = Math.imul(valor, 0x01000193) >>> 0;
  }
  return valor.toString(16).padStart(8, '0');
}

function aBase64(objeto) {
  const bytes = new TextEncoder().encode(JSON.stringify(objeto));
  return btoa(String.fromCharCode(...bytes));
}

function deBase64(texto) {
  const bytes = Uint8Array.from(atob(texto), (letra) => letra.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

const ahoraEnSegundos = () => Math.floor(Date.now() / 1000);

function sign(datos, secreto, opciones = {}) {
  const ahora = ahoraEnSegundos();
  const cuerpo = aBase64({ ...datos, iat: ahora, exp: ahora + aSegundos(opciones.expiresIn || '8h') });
  return `${cuerpo}.${hash(cuerpo + secreto)}`;
}

function verify(token, secreto) {
  const [cuerpo, firma] = String(token).split('.');
  if (!cuerpo || firma !== hash(cuerpo + secreto)) throw new Error('Firma inválida');
  const datos = deBase64(cuerpo);
  if (datos.exp < ahoraEnSegundos()) throw new Error('Token vencido');
  return datos;
}

module.exports = { sign, verify };
