// Tests del servicio de IA, sin llamar a internet: la "IA" es una función de prueba.
// Revisan el plan B (si la IA falla, el asesor arma a mano) y que la respuesta se valide antes de usarla.
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');

const { crearIAService, armarPrompt, interpretarRespuesta } = require('../../src/services/ia.service');

const viaje = { destino: 'Bariloche', preferencias: 'nieve', pasajeros: 4, cantidadDias: 3, comentarioCliente: '' };
const iaQueResponde = (texto) => crearIAService({ clave: 'clave-de-prueba', llamarModelo: async () => texto });

// Silencia el console.error del servicio para que no ensucie la salida de los tests.
async function sinLogs(funcion) {
  const original = console.error;
  console.error = () => {};
  try {
    return await funcion();
  } finally {
    console.error = original;
  }
}

describe('caso correcto', () => {
  test('entiende el JSON aunque venga con texto alrededor', async () => {
    const texto = 'Acá va:\n```json\n{"dias":[{"numero_dia":1,"actividades":"Paseo por el centro."},{"numero_dia":2,"actividades":"Cerro Catedral."},{"numero_dia":3,"actividades":"Circuito Chico."}]}\n```';
    const dias = await iaQueResponde(texto).sugerirItinerario(viaje);
    assert.deepEqual(dias.map((d) => d.numero_dia), [1, 2, 3]);
    assert.equal(dias[1].actividades, 'Cerro Catedral.');
  });

  test('el prompt pide JSON, prohíbe precios y pasa el comentario del cliente', () => {
    const prompt = armarPrompt({ ...viaje, comentarioCliente: 'Más tiempo libre' });
    assert.match(prompt, /Respondé únicamente con JSON/);
    assert.match(prompt, /No escribas precios/);
    assert.match(prompt, /Más tiempo libre/);
  });
});

describe('respuestas que no sirven', () => {
  test('las frases con precios se descartan', () => {
    const dias = interpretarRespuesta(
      '{"dias":[{"numero_dia":1,"actividades":"Paseo en barco. La entrada cuesta $15000. Cena libre."}]}',
      1
    );
    assert.equal(dias[0].actividades, 'Paseo en barco. Cena libre.');
  });

  test('días fuera del viaje se ignoran y los que faltan quedan vacíos para el asesor', () => {
    const dias = interpretarRespuesta('{"dias":[{"numero_dia":1,"actividades":"A"},{"numero_dia":9,"actividades":"B"}]}', 2);
    assert.deepEqual(dias.map((d) => d.actividades), ['A', '']);
  });

  test('JSON roto: plan B con error 503', async () => {
    await sinLogs(() =>
      assert.rejects(iaQueResponde('esto no es json').sugerirItinerario(viaje), { status: 503, codigo: 'IA_NO_DISPONIBLE' })
    );
  });
});

describe('cuando la IA no está o falla', () => {
  test('sin clave de API avisa que se arma a mano', async () => {
    const ia = crearIAService({ clave: '', llamarModelo: async () => assert.fail('no tendría que llamar') });
    await assert.rejects(ia.sugerirItinerario(viaje), { status: 503, message: /armar el itinerario a mano/ });
  });

  test('si la API se cae o tarda demasiado, también hay plan B', async () => {
    const ia = crearIAService({
      clave: 'clave-de-prueba',
      llamarModelo: async () => {
        throw new Error('The operation was aborted due to timeout');
      }
    });
    await sinLogs(() => assert.rejects(ia.sugerirItinerario(viaje), { status: 503 }));
  });
});
