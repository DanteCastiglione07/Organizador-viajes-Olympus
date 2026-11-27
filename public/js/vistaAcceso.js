// Pantalla de inicio de sesión y registro.
import { pedir } from './api.js';
import { guardarSesion } from './sesion.js';
import { el, campo, mostrarMensaje, conBotonOcupado } from './ui.js';

export function mostrarAcceso(app, { alIngresar, aviso }) {
  const mensaje = el('p', { clase: 'mensaje', role: 'status' });
  if (aviso) mostrarMensaje(mensaje, aviso, 'error');
  const contenedorFormulario = el('div');
  const pestanaIngresar = el('button', { type: 'button', clase: 'pestana', role: 'tab', 'aria-selected': 'true', texto: 'Ingresar' });
  const pestanaRegistro = el('button', { type: 'button', clase: 'pestana', role: 'tab', 'aria-selected': 'false', texto: 'Crear cuenta' });

  function elegir(pestana) {
    const esIngreso = pestana === 'ingresar';
    pestanaIngresar.setAttribute('aria-selected', String(esIngreso));
    pestanaRegistro.setAttribute('aria-selected', String(!esIngreso));
    mostrarMensaje(mensaje, '', '');
    contenedorFormulario.replaceChildren(esIngreso ? formularioIngreso() : formularioRegistro());
  }
  pestanaIngresar.addEventListener('click', () => elegir('ingresar'));
  pestanaRegistro.addEventListener('click', () => elegir('registro'));

  async function enviar(evento, ruta, armarDatos) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    await conBotonOcupado(formulario.querySelector('button[type="submit"]'), async () => {
      try {
        const sesion = await pedir('POST', ruta, armarDatos(new FormData(formulario)));
        guardarSesion(sesion);
        alIngresar(sesion.usuario);
      } catch (error) {
        mostrarMensaje(mensaje, error.message, 'error');
      }
    });
  }

  function formularioIngreso() {
    return el('form', { clase: 'formulario', alSubmit: (e) => enviar(e, '/auth/login', (d) => Object.fromEntries(d)) },
      campo('Email', el('input', { name: 'email', type: 'email', autocomplete: 'email', required: true }), true),
      campo('Contraseña', el('input', { name: 'contrasena', type: 'password', autocomplete: 'current-password', required: true }), true),
      el('button', { type: 'submit', clase: 'boton', texto: 'Ingresar' })
    );
  }

  function formularioRegistro() {
    const campoAgencia = campo('Agencia', el('input', { name: 'agencia', maxlength: '100', placeholder: 'Viajes del Sur' }), true);
    campoAgencia.hidden = true;
    const alCambiarRol = (evento) => {
      campoAgencia.hidden = evento.target.value !== 'asesor';
    };
    const opcionRol = (valor, texto, marcada) =>
      el('label', { clase: 'opcion-rol' },
        el('input', { type: 'radio', name: 'rol', value: valor, checked: marcada, alChange: alCambiarRol }),
        texto
      );
    return el('form', { clase: 'formulario', alSubmit: (e) => enviar(e, '/auth/registro', (d) => Object.fromEntries(d)) },
      campo('Nombre y apellido', el('input', { name: 'nombre', maxlength: '100', autocomplete: 'name', required: true }), true),
      campo('Email', el('input', { name: 'email', type: 'email', maxlength: '150', autocomplete: 'email', required: true })),
      campo('Teléfono (opcional)', el('input', { name: 'telefono', maxlength: '30', autocomplete: 'tel' })),
      campo('Contraseña (mínimo 8 caracteres)', el('input', { name: 'contrasena', type: 'password', minlength: '8', maxlength: '72', autocomplete: 'new-password', required: true }), true),
      el('div', { clase: 'campo campo-ancho' },
        el('span', { texto: '¿Cómo vas a usar la app?' }),
        el('div', { clase: 'opciones-rol' }, opcionRol('cliente', 'Quiero viajar', true), opcionRol('asesor', 'Soy asesor de una agencia', false))
      ),
      campoAgencia,
      el('button', { type: 'submit', clase: 'boton', texto: 'Crear cuenta' })
    );
  }

  app.replaceChildren(
    el('section', { clase: 'acceso' },
      el('div', { clase: 'encabezado' },
        el('h1', {}, '¿A dónde querés ', el('em', { texto: 'viajar?' })),
        el('p', { clase: 'bajada', texto: 'Contanos tu viaje y un asesor de la agencia te arma la propuesta, con ayuda de la IA y revisada por una persona.' })
      ),
      el('div', { clase: 'vidrio' },
        el('div', { clase: 'pestanas', role: 'tablist' }, pestanaIngresar, pestanaRegistro),
        contenedorFormulario,
        mensaje,
        el('p', { clase: 'usuarios-prueba', texto: 'Usuarios de prueba: cliente@mail.com / cliente123 · asesora@agencia.com / asesor123' })
      )
    )
  );
  elegir('ingresar');
}
