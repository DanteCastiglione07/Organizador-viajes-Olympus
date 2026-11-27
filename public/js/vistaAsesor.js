// Panel del asesor: busca y filtra solicitudes, arma la propuesta (con ayuda de la IA) y la envía.
import { pedir, armarConsulta } from './api.js';
import {
  el, campo, lista, pesos, fecha, chipEstado, mostrarMensaje, mostrarCargando,
  mostrarError, mostrarVacio, mostrarContenido, conBotonOcupado, paginador, marcarSeleccionada
} from './ui.js';
import { tarjetaPropuesta } from './vistaPropuesta.js';

const ESTADOS = ['nueva', 'en preparación', 'enviada', 'aceptada'];
const MS_POR_DIA = 24 * 60 * 60 * 1000;

const aUTC = (texto) => {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return Date.UTC(anio, mes - 1, dia);
};
const sumarDias = (texto, cantidad) => new Date(aUTC(texto) + cantidad * MS_POR_DIA).toISOString().slice(0, 10);
const diasDelViaje = (s) => Math.round((aUTC(s.fecha_regreso) - aUTC(s.fecha_salida)) / MS_POR_DIA) + 1;

export function mostrarAsesor(app, usuario) {
  const contenedorLista = el('div');
  const panelDetalle = el('section', { clase: 'vidrio detalle', 'aria-live': 'polite', hidden: true });
  let filtros = {};
  let paginaActual = 1;
  let idSeleccionada = null;

  // ---------- Filtros ----------
  const formularioFiltros = el('form', { clase: 'filtros', alSubmit: buscar },
    campo('Destino', el('input', { name: 'destino', maxlength: '100', placeholder: 'Bariloche' })),
    campo('Cliente', el('input', { name: 'cliente', maxlength: '100', placeholder: 'Nombre o email' })),
    campo('Estado', el('select', { name: 'estado' },
      el('option', { value: '', texto: 'Todos' }),
      ESTADOS.map((estado) => el('option', { value: estado, texto: estado }))
    )),
    campo('Salida desde', el('input', { name: 'desde', type: 'date' })),
    campo('Salida hasta', el('input', { name: 'hasta', type: 'date' })),
    el('div', { clase: 'acciones' },
      el('button', { type: 'submit', clase: 'boton boton-chico', texto: 'Buscar' }),
      el('button', { type: 'reset', clase: 'boton boton-secundario boton-chico', texto: 'Limpiar', alClick: () => setTimeout(buscar, 0) })
    )
  );

  function buscar(evento) {
    if (evento) evento.preventDefault();
    filtros = Object.fromEntries(new FormData(formularioFiltros));
    cargarLista(1);
  }

  // ---------- Listado ----------
  async function cargarLista(pagina = paginaActual) {
    paginaActual = pagina;
    mostrarCargando(contenedorLista);
    try {
      const resultado = await pedir('GET', `/solicitudes${armarConsulta({ ...filtros, pagina })}`);
      if (resultado.total === 0) {
        mostrarVacio(contenedorLista, 'No hay solicitudes con esos filtros.');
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

  function tarjetaSolicitud(s) {
    return el('button', { type: 'button', clase: 'tarjeta', 'data-id': String(s.id),
      'aria-current': String(s.id === idSeleccionada), alClick: () => mostrarDetalle(s.id) },
      el('p', { clase: 'tarjeta-titulo', texto: s.destino }),
      chipEstado(s.estado),
      el('p', { clase: 'tarjeta-sub', texto: `${s.cliente_nombre} · ${s.cliente_email}` }),
      el('dl', { clase: 'datos' },
        lista('Salida', fecha(s.fecha_salida)),
        lista('Regreso', fecha(s.fecha_regreso)),
        lista('Pasajeros', s.pasajeros),
        lista('Presupuesto', pesos(s.presupuesto))
      )
    );
  }

  // ---------- Detalle de una solicitud ----------
  // "avisoEditor" es un mensaje para mostrar arriba del editor después de guardar o eliminar.
  async function mostrarDetalle(id, avisoEditor = '') {
    idSeleccionada = id;
    marcarSeleccionada(contenedorLista, id);
    panelDetalle.hidden = false;
    mostrarCargando(panelDetalle, 2);
    panelDetalle.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const s = await pedir('GET', `/solicitudes/${id}`);
      const borrador = s.propuestas.find((p) => p.estado === 'borrador') || null;
      const anteriores = s.propuestas.filter((p) => p.estado !== 'borrador').reverse();
      const contenedorHistorial = el('div');

      mostrarContenido(
        panelDetalle,
        el('div', { clase: 'propuesta-cabecera' }, el('h2', { texto: `${s.destino} · ${s.cliente_nombre}` }), chipEstado(s.estado)),
        el('dl', { clase: 'resumen' },
          lista('Salida', fecha(s.fecha_salida)),
          lista('Regreso', fecha(s.fecha_regreso)),
          lista('Pasajeros', s.pasajeros),
          lista('Presupuesto', pesos(s.presupuesto))
        ),
        el('p', { clase: 'ayuda', texto: `Preferencias: ${s.preferencias || 'sin preferencias'} · Contacto: ${s.cliente_email}` }),
        el('div', { clase: 'acciones' },
          el('button', { type: 'button', clase: 'boton boton-secundario boton-chico', texto: 'Ver historial del cliente', alClick: () => cargarHistorial(s.id_cliente, contenedorHistorial) })
        ),
        contenedorHistorial,
        anteriores.map((p) => tarjetaPropuesta(p, s.presupuesto)),
        parteSegunEstado(s, borrador, avisoEditor)
      );
    } catch (error) {
      mostrarError(panelDetalle, error.message, () => mostrarDetalle(id));
    }
  }

  function parteSegunEstado(s, borrador, avisoEditor) {
    if (s.estado === 'enviada') {
      return el('p', { clase: 'aviso', texto: 'La propuesta está enviada. Hay que esperar la respuesta del cliente.' });
    }
    if (s.estado === 'aceptada') {
      return el('p', { clase: 'aviso', texto: 'El cliente aceptó la propuesta. La reserva y el pago se gestionan por fuera de la app.' });
    }
    return editorDePropuesta(s, borrador, avisoEditor);
  }

  async function cargarHistorial(idCliente, contenedor) {
    mostrarCargando(contenedor, 1);
    try {
      const { cliente, solicitudes } = await pedir('GET', `/clientes/${idCliente}/historial`);
      mostrarContenido(contenedor,
        el('div', { clase: 'propuesta' },
          el('h3', { texto: `Historial de ${cliente.nombre}` }),
          el('ul', { clase: 'itinerario' }, solicitudes.map((h) =>
            el('li', {},
              el('strong', { texto: `${h.destino} · ${fecha(h.fecha_salida)} al ${fecha(h.fecha_regreso)}` }),
              el('span', { texto: `${h.pasajeros} pasajeros · ${pesos(h.presupuesto)} · ${h.estado} · ${h.cantidad_propuestas} propuesta(s)` })
            )
          ))
        )
      );
    } catch (error) {
      mostrarError(contenedor, error.message, () => cargarHistorial(idCliente, contenedor));
    }
  }

  // ---------- Editor de la propuesta ----------
  function editorDePropuesta(s, borrador, avisoInicial) {
    const mensaje = el('p', { clase: 'mensaje', role: 'status' });
    if (avisoInicial) mostrarMensaje(mensaje, avisoInicial, 'ok');
    const avisoPresupuesto = el('p', { clase: 'aviso', hidden: true });
    const totalEnVivo = el('div', { clase: 'total-en-vivo' });
    let generadaConIA = borrador ? borrador.generada_con_ia : false;
    let cambiosSinGuardar = false;

    const inputCosto = (nombre) =>
      el('input', { name: nombre, type: 'number', min: '0', step: '0.01', valor: borrador ? String(borrador[nombre]) : '0', required: true });
    const costos = {
      costo_vuelo: inputCosto('costo_vuelo'),
      costo_alojamiento: inputCosto('costo_alojamiento'),
      costo_actividades: inputCosto('costo_actividades')
    };

    const filas = Array.from({ length: diasDelViaje(s) }, (_, i) => {
      const numero = i + 1;
      const guardado = borrador ? borrador.dias.find((d) => d.numero_dia === numero) : null;
      const actividades = el('textarea', { rows: '2', maxlength: '1000', placeholder: 'Actividades del día', 'aria-label': `Actividades del día ${numero}` });
      actividades.value = guardado ? guardado.actividades : '';
      const alojamiento = el('input', { maxlength: '150', placeholder: 'Alojamiento (opcional)', 'aria-label': `Alojamiento del día ${numero}` });
      alojamiento.value = guardado && guardado.alojamiento ? guardado.alojamiento : '';
      return { numero, actividades, alojamiento };
    });

    // El total que se ve acá es solo una guía: el oficial lo calcula el servidor al guardar.
    function actualizarTotal() {
      const centavos = Object.values(costos).reduce((suma, input) => suma + Math.round((Number(input.value) || 0) * 100), 0);
      totalEnVivo.textContent = `Total: ${pesos(centavos / 100)}`;
      const sePasa = centavos / 100 > s.presupuesto;
      avisoPresupuesto.hidden = !sePasa;
      avisoPresupuesto.textContent = sePasa ? `Se pasa del presupuesto del cliente (${pesos(s.presupuesto)}).` : '';
    }

    function datosDelFormulario() {
      const datos = { generada_con_ia: generadaConIA, dias: [] };
      for (const [nombre, input] of Object.entries(costos)) datos[nombre] = input.value;
      for (const fila of filas) {
        if (fila.actividades.value.trim() === '') continue; // los días vacíos no se mandan
        datos.dias.push({ numero_dia: fila.numero, actividades: fila.actividades.value, alojamiento: fila.alojamiento.value });
      }
      return datos;
    }

    async function generarConIA(boton) {
      await conBotonOcupado(boton, async () => {
        try {
          const sugerencia = await pedir('POST', `/solicitudes/${s.id}/borrador-ia`);
          for (const dia of sugerencia.dias) {
            const fila = filas.find((f) => f.numero === dia.numero_dia);
            if (fila && dia.actividades) fila.actividades.value = dia.actividades;
          }
          generadaConIA = true;
          cambiosSinGuardar = true;
          mostrarMensaje(mensaje, 'La IA sugirió actividades. Revisalas, completá los costos y guardá el borrador.', 'ok');
        } catch (error) {
          mostrarMensaje(mensaje, error.message, 'error');
        }
      });
    }

    async function guardar(boton) {
      await conBotonOcupado(boton, async () => {
        try {
          const datos = datosDelFormulario();
          const { propuesta } = borrador
            ? await pedir('PUT', `/propuestas/${borrador.id}`, datos)
            : await pedir('POST', `/solicitudes/${s.id}/propuestas`, datos);
          const aviso = `Borrador guardado. Total calculado por el servidor: ${pesos(propuesta.total)}.`
            + (propuesta.supera_presupuesto ? ' Ojo: se pasa del presupuesto del cliente.' : '');
          await Promise.all([mostrarDetalle(s.id, aviso), cargarLista()]);
        } catch (error) {
          mostrarMensaje(mensaje, error.message, 'error');
        }
      });
    }

    async function enviar(boton) {
      if (cambiosSinGuardar) {
        mostrarMensaje(mensaje, 'Tenés cambios sin guardar. Guardá el borrador antes de enviarlo.', 'error');
        return;
      }
      await conBotonOcupado(boton, async () => {
        try {
          await pedir('POST', `/propuestas/${borrador.id}/enviar`);
          await Promise.all([mostrarDetalle(s.id), cargarLista()]);
        } catch (error) {
          mostrarMensaje(mensaje, error.message, 'error');
        }
      });
    }

    async function eliminar(boton) {
      await conBotonOcupado(boton, async () => {
        try {
          await pedir('DELETE', `/propuestas/${borrador.id}`);
          await Promise.all([mostrarDetalle(s.id, 'Borrador eliminado.'), cargarLista()]);
        } catch (error) {
          mostrarMensaje(mensaje, error.message, 'error');
        }
      });
    }

    const editor = el('form', { clase: 'propuesta', alSubmit: (e) => e.preventDefault() },
      el('div', { clase: 'propuesta-cabecera' },
        el('h3', { texto: borrador ? `Borrador versión ${borrador.version}` : 'Nueva propuesta' }),
        borrador ? chipEstado('borrador') : null
      ),
      el('p', { clase: 'ayuda', texto: 'El cliente no ve nada hasta que apretás "Enviar al cliente".' }),
      el('div', { clase: 'costos-editor' },
        campo('Vuelos', costos.costo_vuelo),
        campo('Alojamiento', costos.costo_alojamiento),
        campo('Actividades', costos.costo_actividades),
        totalEnVivo
      ),
      avisoPresupuesto,
      el('div', { clase: 'acciones' },
        el('button', { type: 'button', clase: 'boton boton-secundario boton-chico', texto: 'Generar borrador con IA', alClick: (e) => generarConIA(e.currentTarget) })
      ),
      el('div', { clase: 'editor-dias' },
        filas.map((fila) =>
          el('div', { clase: 'editor-dia' },
            el('div', { clase: 'etiqueta-dia' }, `Día ${fila.numero}`, el('small', { texto: fecha(sumarDias(s.fecha_salida, fila.numero - 1)) })),
            fila.actividades,
            fila.alojamiento
          )
        )
      ),
      el('div', { clase: 'acciones' },
        el('button', { type: 'button', clase: 'boton', texto: 'Guardar borrador', alClick: (e) => guardar(e.currentTarget) }),
        borrador ? el('button', { type: 'button', clase: 'boton boton-secundario', texto: 'Enviar al cliente', alClick: (e) => enviar(e.currentTarget) }) : null,
        borrador ? el('button', { type: 'button', clase: 'boton boton-peligro', texto: 'Eliminar borrador', alClick: (e) => eliminar(e.currentTarget) }) : null
      ),
      mensaje
    );

    editor.addEventListener('input', () => {
      cambiosSinGuardar = true;
      actualizarTotal();
    });
    actualizarTotal();
    return editor;
  }

  app.replaceChildren(
    el('div', { clase: 'encabezado' },
      el('h1', {}, 'Panel del ', el('em', { texto: 'asesor' })),
      el('p', { clase: 'bajada', texto: `${usuario.nombre}${usuario.agencia ? ` · ${usuario.agencia}` : ''}. Elegí una solicitud para armar o revisar su propuesta.` })
    ),
    el('section', { clase: 'vidrio' }, el('h2', { texto: 'Buscar solicitudes' }), formularioFiltros),
    el('section', { clase: 'vidrio' }, el('h2', { texto: 'Solicitudes' }), contenedorLista),
    panelDetalle
  );
  cargarLista(1);
}
