// Levanta la app de verdad (Express, rutas, middlewares) en un puerto libre, con repositorios en memoria.
// Los tests le hacen pedidos HTTP reales con fetch, como haría el navegador.
const { crearApp } = require('../../src/app');
const { crearRepositoriosEnMemoria } = require('./repositoriosEnMemoria');
const { crearRelojFijo } = require('../../src/utils/reloj');
const { crearIAService } = require('../../src/services/ia.service');

const FRONTEND_URL = 'http://localhost:5500';
// 26/11/2026 a las 15:00 en Argentina
const AHORA_POR_DEFECTO = '2026-11-26T18:00:00Z';

// IA de prueba: devuelve siempre el mismo itinerario, sin llamar a internet.
function crearIAFalsa() {
  return crearIAService({
    clave: 'clave-de-prueba',
    llamarModelo: async ({ prompt }) => {
      const cantidad = Number(/Cantidad de días: (\d+)/.exec(prompt)[1]);
      const dias = Array.from({ length: cantidad }, (_, i) => ({ numero_dia: i + 1, actividades: `Actividad sugerida para el día ${i + 1}.` }));
      return JSON.stringify({ dias });
    }
  });
}

async function levantarServidor({ ia = crearIAFalsa(), ahora = AHORA_POR_DEFECTO } = {}) {
  const repos = crearRepositoriosEnMemoria();
  const app = crearApp({
    ...repos,
    reloj: crearRelojFijo(ahora),
    ia,
    jwtSecreto: 'secreto-solo-para-tests',
    frontendUrl: FRONTEND_URL
  });
  const servidor = await new Promise((resolver) => {
    const s = app.listen(0, () => resolver(s));
  });
  const url = `http://127.0.0.1:${servidor.address().port}`;

  async function pedir(metodo, ruta, { token, cuerpo, crudo, encabezados = {} } = {}) {
    const respuesta = await fetch(url + ruta, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined || crudo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...encabezados
      },
      body: crudo !== undefined ? crudo : cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
    });
    const texto = await respuesta.text();
    return { status: respuesta.status, cuerpo: texto ? JSON.parse(texto) : null, encabezados: respuesta.headers };
  }

  async function registrar(datos) {
    const { status, cuerpo } = await pedir('POST', '/api/auth/registro', { cuerpo: { contrasena: 'clave-segura', ...datos } });
    if (status !== 201) throw new Error(`No se pudo registrar: ${JSON.stringify(cuerpo)}`);
    return cuerpo;
  }

  const cerrar = () => new Promise((resolver) => servidor.close(resolver));
  return { url, repos, pedir, registrar, cerrar };
}

module.exports = { levantarServidor, crearIAFalsa, FRONTEND_URL };
