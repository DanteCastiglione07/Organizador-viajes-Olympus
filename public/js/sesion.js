// Guarda el token y los datos del usuario mientras tenga la sesión abierta.
const CLAVE = 'organizador_viajes_sesion';

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    // Si el navegador no deja guardar, la sesión dura hasta recargar la página.
  }
}

export function leerSesion() {
  try {
    const texto = localStorage.getItem(CLAVE);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // nada que hacer
  }
}
