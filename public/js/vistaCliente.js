// Pantalla del cliente: pide un viaje, ve sus solicitudes y responde las propuestas.
import { pedir, armarConsulta } from './api.js';
import {
  el, campo, lista, pesos, fecha, hoyLocal, chipEstado, mostrarMensaje, mostrarCargando,
  mostrarError, mostrarVacio, mostrarContenido, conBotonOcupado, paginador, marcarSeleccionada
} from './ui.js';
import { tarjetaPropuesta } from './vistaPropuesta.js';

export function mostrarCliente(app, usuario) {
  const mensajeFormulario = el('p', { clase: 'mensaje', role: 'status' });
  const contenedorLista = el('div');
  const panelDetalle = el('section', { clase: 'vidrio detalle', 'aria-live': 'polite', hidden: true });
  let paginaActual = 1;
  let idSeleccionada = null;

  // ---------- Formulario para pedir un viaje ----------
  const hoy = hoyLocal();
  const formulario = el('form', { clase: 'formulario', alSubmit: enviarSolicitud },
    campo('Destino', el('input', { name: 'destino', maxlength: '100', placeholder: 'Bariloche', required: true }), true),
    campo('Salida', el('input', { name: 'fecha_salida', type: 'date', min: hoy, required: true })),
    campo('Regreso', el('input', { name: 'fecha_regreso', type: 'date', min: hoy, required: true })),
    campo('Pasajeros', el('input', { name: 'pasajeros', type: 'number', min: '1', max: '50', step: '1', valor: '1', required: true })),
    campo('Presupuesto en pesos', el('input', { name: 'presupuesto', type: 'number', min: '1', max: '9999999999', step: '1', placeholder: '2500000', required: true })),
    campo('Preferencias', el('textarea', { name: 'preferencias', rows: '3', maxlength: '2000', placeholder: 'Nieve, actividades para chicos, hotel cerca del centro' }), true),
    el('button', { type: 'submit', clase: 'boton', texto: 'Enviar solicitud' }),
    mensajeFormulario
  );

  async function enviarSolicitud(evento) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario));
    // Aviso rápido en el navegador; la regla de verdad la revisa el servidor igual.
    if (datos.fecha_regreso <= datos.fecha_salida) {
      mostrarMensaje(mensajeFormulario, 'La fecha de regreso tiene que ser posterior a la de salida.', 'error');
      return;
    }
    await conBotonOcupado(formulario.querySelector('button'), async () => {
      try {
        const respuesta = await pedir('POST', '/solicitudes', datos);
        mostrarMensaje(mensajeFormulario, respuesta.mensaje, 'ok');
        formulario.reset();
        await cargarLista(1);
        mostrarDetalle(respuesta.solicitud.id);
      } catch (error) {
        mostrarMensaje(mensajeFormulario, error.message, 'error');
      }
    });
  }

  // ---------- Mis solicitudes ----------
  async function cargarLista(pagina = paginaActual) {
    paginaActual = pagina;
    mostrarCargando(contenedorLista);
    try {
      const resultado = await pedir('GET', `/solicitudes${armarConsulta({ pagina })}`);
      if (resultado.total === 0) {
        mostrarVacio(contenedorLista, 'Todavía no pediste ningún viaje. Completá el formulario para empezar.');
        return;
      }
      mostrarContenido(
        contenedorLista,
        el('ul', { clase: 'lista' }, resultado.datos.map((s) => el('li', {}, tarjetaSolicitud(s)))),
        paginador(resultado, cargarLista)
      );
    } catch (error) {
      mostrarError(contenedorLista, error.message, () => cargarLista(pagina));
    }
  }

  function tarjetaSolicitud(solicitud) {
    return el('button', {
      type: 'button',
      clase: 'tarjeta',
      'data-id': String(solicitud.id),
      'aria-current': String(solicitud.id === idSeleccionada),
      alClick: () => mostrarDetalle(solicitud.id)
    },
      el('p', { clase: 'tarjeta-titulo', texto: solicitud.destino }),
      chipEstado(solicitud.estado),
      el('dl', { clase: 'datos' },
        lista('Salida', fecha(solicitud.fecha_salida)),
        lista('Regreso', fecha(solicitud.fecha_regreso)),
        lista('Pasajeros', solicitud.pasajeros),
        lista('Presupuesto', pesos(solicitud.presupuesto))
      )
    );
  }

  // ---------- Detalle y respuesta a la propuesta ----------
  async function mostrarDetalle(id) {
    idSeleccionada = id;
    marcarSeleccionada(contenedorLista, id);
    panelDetalle.hidden = false;
    mostrarCargando(panelDetalle, 2);
    panelDetalle.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const solicitud = await pedir('GET', `/solicitudes/${id}`);
      const propuestas = [...solicitud.propuestas].reverse(); // la más nueva primero
      mostrarContenido(
        panelDetalle,
        el('div', { clase: 'propuesta-cabecera' }, el('h2', { texto: `Tu viaje a ${solicitud.destino}` }), chipEstado(solicitud.estado)),
        el('dl', { clase: 'resumen' },
          lista('Salida', fecha(solicitud.fecha_salida)),
          lista('Regreso', fecha(solicitud.fecha_regreso)),
          lista('Pasajeros', solicitud.pasajeros),
          lista('Presupuesto', pesos(solicitud.presupuesto))
        ),
        solicitud.preferencias ? el('p', { clase: 'ayuda', texto: `Preferencias: ${solicitud.preferencias}` }) : null,
        propuestas.length === 0
          ? el('div', { clase: 'estado-pantalla' }, el('p', { texto: 'El asesor todavía está preparando tu propuesta. Te va a aparecer acá cuando la envíe.' }))
          : propuestas.map((p) => tarjetaPropuesta(p, solicitud.presupuesto, p.estado === 'enviada' ? accionesDeRespuesta(p) : null))
      );
    } catch (error) {
      mostrarError(panelDetalle, error.message, () => mostrarDetalle(id));
    }
  }

  function accionesDeRespuesta(propuesta) {
    const mensaje = el('p', { clase: 'mensaje', role: 'status' });
    const comentario = el('textarea', { rows: '2', maxlength: '1000', placeholder: 'Por ejemplo: un hotel más cerca del centro' });

    async function responder(boton, ruta, cuerpo) {
      await conBotonOcupado(boton, async () => {
        try {
          await pedir('POST', ruta, cuerpo);
          await Promise.all([cargarLista(), mostrarDetalle(idSeleccionada)]);
        } catch (error) {
          mostrarMensaje(mensaje, error.message, 'error');
        }
      });
    }

    const botonAceptar = el('button', { type: 'button', clase: 'boton', texto: 'Aceptar propuesta' });
    botonAceptar.addEventListener('click', () => responder(botonAceptar, `/propuestas/${propuesta.id}/aceptar`));
    const botonCambios = el('button', { type: 'button', clase: 'boton boton-secundario', texto: 'Pedir cambios' });
    botonCambios.addEventListener('click', () => {
      if (comentario.value.trim() === '') {
        mostrarMensaje(mensaje, 'Contale al asesor qué querés cambiar.', 'error');
        comentario.focus();
        return;
      }
      responder(botonCambios, `/propuestas/${propuesta.id}/pedir-cambios`, { comentario: comentario.value });
    });

    return el('div', { clase: 'detalle' },
      campo('¿Querés cambiar algo? Contale al asesor', comentario, true),
      el('div', { clase: 'acciones' }, botonAceptar, botonCambios),
      mensaje
    );
  }

  app.replaceChildren(
    el('div', { clase: 'encabezado' },
      el('h1', {}, 'Hola, ', el('em', { texto: usuario.nombre.split(' ')[0] })),
      el('p', { clase: 'bajada', texto: 'Contanos tu próximo viaje. Un asesor arma la propuesta y te la manda por acá.' })
    ),
    el('div', { clase: 'dos-columnas' },
      el('section', { clase: 'vidrio' }, el('h2', { texto: 'Pedí tu viaje' }), formulario),
      el('section', { clase: 'vidrio' }, el('h2', { texto: 'Mis solicitudes' }), contenedorLista)
    ),
    panelDetalle
  );
  cargarLista(1);
}
