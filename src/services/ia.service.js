// Borrador del itinerario con IA (Claude).
// Reglas (clases 14 y 15): el prompt vive en el código, se le pide JSON y no prosa,
// la respuesta se valida antes de usarla y, si algo falla, el asesor arma el itinerario a mano.
const AppError = require('../utils/AppError');
const { esTexto } = require('../utils/validaciones');
const { ACTIVIDADES_LARGO_MAXIMO, IA_TIEMPO_MAXIMO_MS, IA_MAX_TOKENS } = require('../config/reglas');

const URL_API = 'https://api.anthropic.com/v1/messages';
const VERSION_API = '2023-06-01';

// Si una frase menciona plata, se descarta: la IA no puede poner precios (SPEC).
const MENCIONA_PRECIO = /(\$|u\$s|usd|ars|euros?|d[oó]lares?|pesos)\s*\d|\d\s*(\$|u\$s|usd|ars|euros?|d[oó]lares?|pesos)\b/i;

function armarPrompt({ destino, preferencias, pasajeros, cantidadDias, comentarioCliente }) {
  return [
    'Sos un asistente de una agencia de viajes. Armá un borrador de itinerario que después revisa un asesor.',
    `Destino: ${destino}`,
    `Cantidad de días: ${cantidadDias}`,
    `Pasajeros: ${pasajeros}`,
    `Preferencias del cliente: ${preferencias || 'sin preferencias'}`,
    comentarioCliente ? `En la versión anterior el cliente pidió estos cambios: ${comentarioCliente}` : '',
    '',
    'Reglas:',
    '- Proponé solo actividades para cada día. No escribas precios, costos ni montos de ningún tipo.',
    '- No inventes reservas ni confirmaciones.',
    '- Escribí en español, de forma breve (una o dos oraciones por día).',
    `- Respondé únicamente con JSON, sin texto antes ni después, con esta forma exacta:`,
    '{"dias":[{"numero_dia":1,"actividades":"..."}]}',
    `- Tiene que haber exactamente ${cantidadDias} días, numerados del 1 al ${cantidadDias}.`
  ].filter((linea) => linea !== '').join('\n');
}

// Llama a la API de Claude. Si tarda más del tiempo máximo, se corta.
async function llamarAPIDeClaude({ clave, modelo, prompt, tiempoMaximoMs }) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), tiempoMaximoMs);
  try {
    const respuesta = await fetch(URL_API, {
      method: 'POST',
      headers: {
        'x-api-key': clave,
        'anthropic-version': VERSION_API,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: modelo,
        max_tokens: IA_MAX_TOKENS,
        messages: [{ role: 'user', content: prompt }]
      }),
      signal: controlador.signal
    });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
    const datos = await respuesta.json();
    // El texto viene en los bloques de tipo "text" del campo content.
    return (datos.content || [])
      .filter((bloque) => bloque.type === 'text')
      .map((bloque) => bloque.text)
      .join('');
  } finally {
    clearTimeout(temporizador);
  }
}

function sacarFrasesConPrecios(texto) {
  return texto
    .split(/(?<=[.!?])\s+/)
    .filter((frase) => !MENCIONA_PRECIO.test(frase))
    .join(' ')
    .trim();
}

// No le creemos a la IA sin validar: revisamos el JSON día por día.
// Devuelve un día por cada número del 1 al total; si la IA no completó alguno, queda vacío para el asesor.
function interpretarRespuesta(texto, cantidadDias) {
  const inicio = esTexto(texto) ? texto.indexOf('{') : -1;
  const fin = esTexto(texto) ? texto.lastIndexOf('}') : -1;
  if (inicio === -1 || fin <= inicio) throw new Error('La respuesta no trae JSON');

  const datos = JSON.parse(texto.slice(inicio, fin + 1));
  if (!datos || !Array.isArray(datos.dias)) throw new Error('El JSON no trae la lista "dias"');

  const actividadesPorDia = new Map();
  for (const dia of datos.dias) {
    const numero = dia ? dia.numero_dia : undefined;
    const valido = Number.isInteger(numero) && numero >= 1 && numero <= cantidadDias && esTexto(dia.actividades);
    if (!valido || actividadesPorDia.has(numero)) continue;
    const limpio = sacarFrasesConPrecios(dia.actividades).slice(0, ACTIVIDADES_LARGO_MAXIMO);
    actividadesPorDia.set(numero, limpio);
  }
  if (actividadesPorDia.size === 0) throw new Error('Ningún día de la respuesta sirve');

  return Array.from({ length: cantidadDias }, (_, i) => ({
    numero_dia: i + 1,
    actividades: actividadesPorDia.get(i + 1) || '',
    alojamiento: ''
  }));
}

function crearIAService({ clave, modelo, llamarModelo = llamarAPIDeClaude, tiempoMaximoMs = IA_TIEMPO_MAXIMO_MS }) {
  async function sugerirItinerario(datosDelViaje) {
    if (!clave) {
      throw new AppError(503, 'IA_NO_DISPONIBLE', 'La IA no está configurada. Podés armar el itinerario a mano.');
    }
    try {
      const texto = await llamarModelo({ clave, modelo, prompt: armarPrompt(datosDelViaje), tiempoMaximoMs });
      return interpretarRespuesta(texto, datosDelViaje.cantidadDias);
    } catch (error) {
      // Queda registrado en la consola del servidor para poder revisar qué pasó.
      console.error(`[IA] No se pudo generar el borrador: ${error.message}`);
      throw new AppError(503, 'IA_NO_DISPONIBLE', 'La IA no pudo armar el borrador. Podés armar el itinerario a mano.');
    }
  }

  return { sugerirItinerario };
}

module.exports = { crearIAService, armarPrompt, interpretarRespuesta };
