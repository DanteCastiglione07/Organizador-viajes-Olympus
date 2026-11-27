// Todos los pedidos al servidor pasan por acá.
// Arreglos que salieron del revisor (TP 7):
// - Si el servidor no contesta, el pedido se corta a los 15 segundos y se avisa (antes el botón quedaba trabado).
// - Si la respuesta no es JSON, se muestra el error real (antes decía que el servidor estaba apagado).
import { leerSesion, cerrarSesion } from './sesion.js';

const BASE = '/api';
const TIEMPO_MAXIMO_MS = 15000;

export class ErrorApi extends Error {
  constructor(mensaje, status, codigo) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
  }
}

export async function pedir(metodo, ruta, cuerpo) {
  const sesion = leerSesion();
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_MAXIMO_MS);
  let respuesta;
  try {
    respuesta = await fetch(BASE + ruta, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(sesion ? { Authorization: `Bearer ${sesion.token}` } : {})
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      signal: controlador.signal
    });
  } catch (error) {
    const mensaje = error.name === 'AbortError'
      ? 'El servidor tardó demasiado en responder. Probá de nuevo en un rato.'
      : 'No se pudo conectar con el servidor. Revisá tu conexión.';
    throw new ErrorApi(mensaje, 0, 'SIN_CONEXION');
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.status === 204) return null;
  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    // La respuesta no era JSON (por ejemplo, una página de error): se avisa con el código.
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401 && sesion) {
      cerrarSesion();
      window.dispatchEvent(new CustomEvent('sesion-vencida'));
    }
    const mensaje = datos && datos.error ? datos.error.mensaje : `El servidor respondió con un error (${respuesta.status}).`;
    throw new ErrorApi(mensaje, respuesta.status, datos && datos.error ? datos.error.codigo : 'DESCONOCIDO');
  }
  return datos;
}

// Arma "?clave=valor&..." sin los filtros vacíos.
export function armarConsulta(parametros) {
  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== null && valor !== '') consulta.set(clave, valor);
  }
  const texto = consulta.toString();
  return texto ? `?${texto}` : '';
}
