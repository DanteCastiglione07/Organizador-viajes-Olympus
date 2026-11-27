// Punto de entrada: según quién inició sesión, muestra la pantalla del cliente o la del asesor.
import { pedir } from './api.js';
import { leerSesion, cerrarSesion } from './sesion.js';
import { mostrarAcceso } from './vistaAcceso.js';
import { mostrarCliente } from './vistaCliente.js';
import { mostrarAsesor } from './vistaAsesor.js';
import { mostrarCargando, mostrarError } from './ui.js';

const app = document.getElementById('app');
const zonaUsuario = document.getElementById('usuario-actual');
const nombreUsuario = document.getElementById('nombre-usuario');

function mostrarPantallaDe(usuario) {
  zonaUsuario.hidden = false;
  nombreUsuario.textContent = `${usuario.nombre} · ${usuario.rol}`;
  if (usuario.rol === 'asesor') mostrarAsesor(app, usuario);
  else mostrarCliente(app, usuario);
}

function irAlAcceso(aviso) {
  zonaUsuario.hidden = true;
  mostrarAcceso(app, { alIngresar: mostrarPantallaDe, aviso });
}

async function iniciar() {
  if (!leerSesion()) return irAlAcceso();
  // Se confirma con el servidor que el token sigue siendo válido.
  mostrarCargando(app, 2);
  try {
    const { usuario } = await pedir('GET', '/auth/yo');
    mostrarPantallaDe(usuario);
  } catch (error) {
    if (error.status === 401) return irAlAcceso('Tu sesión venció. Volvé a ingresar.');
    mostrarError(app, error.message, iniciar);
  }
}

document.getElementById('boton-salir').addEventListener('click', () => {
  cerrarSesion();
  irAlAcceso();
});
window.addEventListener('sesion-vencida', () => irAlAcceso('Tu sesión venció. Volvé a ingresar.'));

// El video de fondo es decorativo: si la persona pidió menos movimiento en su sistema, queda quieto.
const video = document.querySelector('.fondo-video');
if (video && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  video.removeAttribute('autoplay');
  video.pause();
}

iniciar();
