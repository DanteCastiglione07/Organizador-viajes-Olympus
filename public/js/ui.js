// Herramientas para armar la pantalla. Nunca se usa innerHTML con datos:
// todo el texto entra con textContent, así nadie puede meter código en la página.

// el('p', { clase: 'x', texto: 'Hola' }, hijo1, hijo2...)
export function el(etiqueta, opciones = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(opciones)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (clave === 'clase') nodo.className = valor;
    else if (clave === 'texto') nodo.textContent = valor;
    else if (/^al[A-Z]/.test(clave)) nodo.addEventListener(clave.slice(2).toLowerCase(), valor); // alClick -> click
    else if (clave === 'valor') nodo.value = valor;
    else if (valor === true) nodo.setAttribute(clave, '');
    else nodo.setAttribute(clave, valor);
  }
  for (const hijo of hijos.flat()) {
    if (hijo !== null && hijo !== undefined && hijo !== false) nodo.append(hijo);
  }
  return nodo;
}

const formatoPesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });
export const pesos = (monto) => formatoPesos.format(Number(monto));

// "2027-07-12" -> "12/07/2027"
export function fecha(texto) {
  if (!texto) return '';
  const [anio, mes, dia] = texto.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// "2026-11-26 22:30:00" -> "26/11/2026 22:30"
export function fechaHora(texto) {
  return texto ? `${fecha(texto)} ${texto.slice(11, 16)}` : '';
}

// Hoy en la compu del usuario, para el mínimo de los campos de fecha.
export function hoyLocal() {
  const ahora = new Date();
  const dosCifras = (n) => String(n).padStart(2, '0');
  return `${ahora.getFullYear()}-${dosCifras(ahora.getMonth() + 1)}-${dosCifras(ahora.getDate())}`;
}

const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function chipEstado(estado) {
  const clase = estado.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');
  return el('span', { clase: `chip chip-${clase}`, texto: conMayuscula(estado) });
}

export function campo(etiqueta, control, ancho = false) {
  return el('label', { clase: ancho ? 'campo campo-ancho' : 'campo' }, el('span', { texto: etiqueta }), control);
}

export function lista(dt, dd) {
  return el('div', {}, el('dt', { texto: dt }), el('dd', { texto: String(dd) }));
}

export function mostrarMensaje(nodo, texto, tipo) {
  nodo.textContent = texto;
  nodo.className = `mensaje ${tipo || ''}`;
}

// Los cuatro estados de cualquier listado: cargando, error con reintentar, vacío y cargado.
export function mostrarCargando(contenedor, cantidad = 3) {
  contenedor.replaceChildren(...Array.from({ length: cantidad }, () => el('div', { clase: 'esqueleto', 'aria-hidden': 'true' })));
  contenedor.setAttribute('aria-busy', 'true');
}

export function mostrarError(contenedor, mensaje, alReintentar) {
  contenedor.removeAttribute('aria-busy');
  contenedor.replaceChildren(
    el('div', { clase: 'estado-pantalla error', role: 'alert' },
      el('p', { texto: mensaje }),
      alReintentar ? el('button', { type: 'button', clase: 'boton boton-chico', texto: 'Reintentar', alClick: alReintentar }) : null
    )
  );
}

export function mostrarVacio(contenedor, mensaje) {
  contenedor.removeAttribute('aria-busy');
  contenedor.replaceChildren(el('div', { clase: 'estado-pantalla' }, el('p', { texto: mensaje })));
}

export function mostrarContenido(contenedor, ...nodos) {
  contenedor.removeAttribute('aria-busy');
  contenedor.replaceChildren(...nodos.flat().filter((nodo) => nodo !== null && nodo !== undefined && nodo !== false));
}

// Botón que se desactiva mientras espera al servidor, para que no se mande dos veces.
export async function conBotonOcupado(boton, tarea) {
  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Un momento...';
  try {
    return await tarea();
  } finally {
    boton.disabled = false;
    boton.textContent = textoOriginal;
  }
}

export function paginador({ pagina, total_paginas: totalPaginas, total }, irA) {
  if (totalPaginas <= 1) return null;
  return el('div', { clase: 'paginador' },
    el('button', { type: 'button', clase: 'boton boton-secundario boton-chico', texto: 'Anterior', disabled: pagina <= 1, alClick: () => irA(pagina - 1) }),
    el('span', { texto: `Página ${pagina} de ${totalPaginas} · ${total} en total` }),
    el('button', { type: 'button', clase: 'boton boton-secundario boton-chico', texto: 'Siguiente', disabled: pagina >= totalPaginas, alClick: () => irA(pagina + 1) })
  );
}

// Marca en el listado cuál es la solicitud abierta (para lectores de pantalla y para el borde dorado).
export function marcarSeleccionada(contenedor, id) {
  for (const tarjeta of contenedor.querySelectorAll('.tarjeta')) {
    tarjeta.setAttribute('aria-current', String(Number(tarjeta.dataset.id) === id));
  }
}
