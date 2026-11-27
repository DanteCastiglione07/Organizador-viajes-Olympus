// Muestra una propuesta (costos, total e itinerario). La usan el cliente y el asesor.
import { el, pesos, fecha, fechaHora, chipEstado } from './ui.js';

export function tarjetaPropuesta(propuesta, presupuesto, ...accionesExtra) {
  return el('article', { clase: 'propuesta' },
    el('div', { clase: 'propuesta-cabecera' },
      el('h3', { texto: `Propuesta versión ${propuesta.version}` }),
      chipEstado(propuesta.estado)
    ),
    propuesta.fecha_envio ? el('p', { clase: 'ayuda', texto: `Enviada el ${fechaHora(propuesta.fecha_envio)}` }) : null,
    propuesta.generada_con_ia ? el('p', { clase: 'ayuda', texto: 'El itinerario empezó como un borrador de la IA y lo revisó el asesor.' }) : null,
    el('table', { clase: 'costos' },
      el('tbody', {},
        filaCosto('Vuelos', propuesta.costo_vuelo),
        filaCosto('Alojamiento', propuesta.costo_alojamiento),
        filaCosto('Actividades', propuesta.costo_actividades),
        el('tr', { clase: 'total' }, el('td', { texto: 'Total' }), el('td', { texto: pesos(propuesta.total) }))
      )
    ),
    propuesta.supera_presupuesto
      ? el('p', { clase: 'aviso', texto: `El total se pasa del presupuesto de ${pesos(presupuesto)}.` })
      : null,
    el('ol', { clase: 'itinerario' },
      propuesta.dias.map((dia) =>
        el('li', {},
          el('strong', { texto: `Día ${dia.numero_dia} · ${fecha(dia.fecha)}` }),
          el('span', { texto: dia.actividades }),
          dia.alojamiento ? el('p', { clase: 'ayuda', texto: `Alojamiento: ${dia.alojamiento}` }) : null
        )
      )
    ),
    propuesta.comentario_cliente
      ? el('p', { clase: 'comentario', texto: `Cambios que pidió el cliente: ${propuesta.comentario_cliente}` })
      : null,
    ...accionesExtra
  );
}

function filaCosto(nombre, monto) {
  return el('tr', {}, el('td', { texto: nombre }), el('td', { texto: pesos(monto) }));
}
