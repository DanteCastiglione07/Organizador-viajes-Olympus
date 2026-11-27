// Versión de public/js/api.js para la demo sin servidor. Tiene la misma forma (pedir, armarConsulta
// y ErrorApi), así las pantallas no cambian nada. La única diferencia es que en vez de hacer fetch a /api,
// le pasa el pedido al "servidor" que corre en el navegador (servidor-en-el-navegador.js).
import { leerSesion, cerrarSesion } from '../../public/js/sesion.js';
import { ErrorApi, armarConsulta } from '../../public/js/api.js';
import servidor from './servidor-en-el-navegador.js';

export { ErrorApi, armarConsulta };

// Una pequeña espera, para que se vean los estados de "cargando" igual que con el servidor de verdad.
const DEMORA_MS = 150;
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

export async function pedir(metodo, ruta, cuerpo) {
  const sesion = leerSesion();
  await esperar(DEMORA_MS);
  const { status, datos } = await servidor.atender({ metodo, ruta, cuerpo, token: sesion ? sesion.token : null });

  if (status === 204) return null;
  if (status >= 400) {
    if (status === 401 && sesion) {
      cerrarSesion();
      window.dispatchEvent(new CustomEvent('sesion-vencida'));
    }
    throw new ErrorApi(datos.error.mensaje, status, datos.error.codigo);
  }
  return datos;
}

// Botón "Reiniciar datos" del aviso de la demo. Pide un segundo clic para confirmar.
const botonReiniciar = document.getElementById('reiniciar-demo');
if (botonReiniciar) {
  const textoOriginal = botonReiniciar.textContent;
  let confirmando = false;
  botonReiniciar.addEventListener('click', () => {
    if (!confirmando) {
      confirmando = true;
      botonReiniciar.textContent = '¿Seguro? Tocá de nuevo';
      setTimeout(() => {
        confirmando = false;
        botonReiniciar.textContent = textoOriginal;
      }, 4000);
      return;
    }
    servidor.reiniciar();
    cerrarSesion();
    window.location.reload();
  });
}
