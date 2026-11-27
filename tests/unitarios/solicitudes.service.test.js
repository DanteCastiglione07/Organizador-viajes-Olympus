// Tests unitarios de las reglas de las solicitudes: caso correcto, datos inválidos y casos límite.
// Incluyen los problemas que encontró el revisor en los TP 6 y 7 (30 de febrero, objetos, montos que no entran en la base).
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');

const { validarSolicitud, crearSolicitudesService } = require('../../src/services/solicitudes.service');
const { crearRepositoriosEnMemoria } = require('../dobles/repositoriosEnMemoria');
const { crearRelojFijo } = require('../../src/utils/reloj');
const { DINERO_MAXIMO, PAGINA_LIMITE_POR_DEFECTO, PAGINA_LIMITE_MAXIMO } = require('../../src/config/reglas');

const HOY = '2026-11-26';
const solicitudValida = {
  destino: 'Bariloche',
  fecha_salida: '2027-07-12',
  fecha_regreso: '2027-07-16',
  pasajeros: 4,
  presupuesto: 2500000,
  preferencias: 'nieve, actividades para chicos'
};
const con = (cambios) => ({ ...solicitudValida, ...cambios });
const validar = (cambios) => validarSolicitud(con(cambios), HOY);

describe('validarSolicitud: casos correctos', () => {
  test('una solicitud completa no tiene errores', () => {
    assert.equal(validarSolicitud(solicitudValida, HOY), null);
  });

  test('acepta pasajeros y presupuesto como texto, como llegan del formulario', () => {
    assert.equal(validar({ pasajeros: '4', presupuesto: '2500000.50' }), null);
  });

  test('las preferencias son opcionales', () => {
    assert.equal(validar({ preferencias: undefined }), null);
  });
});

describe('validarSolicitud: datos inválidos', () => {
  test('sin destino o con solo espacios', () => {
    assert.equal(validar({ destino: undefined }), 'El destino es obligatorio.');
    assert.equal(validar({ destino: '    ' }), 'El destino es obligatorio.');
  });

  test('fechas que no existen o con otro formato (antes pasaban)', () => {
    assert.equal(validar({ fecha_salida: '2027-02-30', fecha_regreso: '2027-03-05' }), 'La fecha de salida no es válida.');
    assert.equal(validar({ fecha_salida: '12/07/2027' }), 'La fecha de salida no es válida.');
    assert.equal(validar({ fecha_regreso: '2027-07-12T23:00' }), 'La fecha de regreso no es válida.');
  });

  test('un objeto en lugar de texto se rechaza sin romper nada (antes tiraba el servidor)', () => {
    assert.equal(validar({ fecha_salida: { toString: 1 } }), 'La fecha de salida no es válida.');
    assert.match(validar({ pasajeros: { toString: 1 } }), /pasajeros/);
    assert.match(validar({ presupuesto: { valueOf: 1 } }), /presupuesto/);
  });

  test('pasajeros con coma, en letras o como verdadero/falso', () => {
    for (const pasajeros of [2.5, 'cuatro', true]) assert.match(validar({ pasajeros }), /pasajeros/);
  });

  test('presupuestos que la base no puede guardar bien (antes pasaban)', () => {
    assert.match(validar({ presupuesto: 0.004 }), /presupuesto/); // se guardaba como 0.00
    assert.match(validar({ presupuesto: 'Infinity' }), /presupuesto/);
    assert.match(validar({ presupuesto: 1e15 }), /presupuesto/);
  });

  test('destino o preferencias más largos de lo que entra en la base', () => {
    assert.match(validar({ destino: 'a'.repeat(101) }), /100 caracteres/);
    assert.match(validar({ preferencias: 'a'.repeat(2001) }), /preferencias/);
  });
});

describe('validarSolicitud: casos límite', () => {
  test('regreso el mismo día no; un día después sí', () => {
    assert.equal(validar({ fecha_regreso: '2027-07-12' }), 'La fecha de regreso tiene que ser posterior a la de salida.');
    assert.equal(validar({ fecha_regreso: '2027-07-13' }), null);
  });

  test('salida hoy sí; ayer no', () => {
    assert.equal(validar({ fecha_salida: HOY, fecha_regreso: '2026-11-30' }), null);
    assert.equal(validar({ fecha_salida: '2026-11-25', fecha_regreso: '2026-11-30' }), 'La fecha de salida no puede ser anterior a hoy.');
  });

  test('pasajeros: 0 no, 1 sí, 50 sí, 51 no', () => {
    assert.match(validar({ pasajeros: 0 }), /pasajeros/);
    assert.equal(validar({ pasajeros: 1 }), null);
    assert.equal(validar({ pasajeros: 50 }), null);
    assert.match(validar({ pasajeros: 51 }), /pasajeros/);
  });

  test('presupuesto: 0,99 no, 1 sí, el máximo sí, un centavo más no', () => {
    assert.match(validar({ presupuesto: 0.99 }), /presupuesto/);
    assert.equal(validar({ presupuesto: 1 }), null);
    assert.equal(validar({ presupuesto: DINERO_MAXIMO }), null);
    assert.match(validar({ presupuesto: '10000000000.00' }), /presupuesto/);
  });

  test('destino de 100 caracteres justos sí', () => {
    assert.equal(validar({ destino: 'a'.repeat(100) }), null);
  });

  test('viaje de 60 días sí, de 61 no', () => {
    assert.equal(validar({ fecha_salida: '2027-01-01', fecha_regreso: '2027-03-01' }), null);
    assert.match(validar({ fecha_salida: '2027-01-01', fecha_regreso: '2027-03-02' }), /60 días/);
  });
});

describe('servicio de solicitudes con reloj fijo', () => {
  function armar(ahora) {
    const repos = crearRepositoriosEnMemoria();
    const servicio = crearSolicitudesService({ ...repos, reloj: crearRelojFijo(ahora) });
    return { repos, servicio };
  }

  async function crearCliente(repos, email) {
    return repos.usuariosRepo.crear({ nombre: email, email, contrasenaHash: 'x', telefono: null, rol: 'cliente', agencia: null });
  }

  test('zona horaria: a las 22:00 de Argentina todavía es "hoy", aunque en UTC ya sea mañana', async () => {
    // 27/11 a la 01:00 en UTC = 26/11 a las 22:00 en Argentina
    const { repos, servicio } = armar('2026-11-27T01:00:00Z');
    const cliente = await crearCliente(repos, 'pablo@mail.com');
    const solicitud = await servicio.crear(cliente, con({ fecha_salida: '2026-11-26', fecha_regreso: '2026-11-30' }));
    assert.equal(solicitud.fecha_salida, '2026-11-26');
  });

  test('a la 01:00 de Argentina ya es el día siguiente: la salida de ayer se rechaza', async () => {
    // 27/11 a las 04:00 en UTC = 27/11 a la 01:00 en Argentina
    const { repos, servicio } = armar('2026-11-27T04:00:00Z');
    const cliente = await crearCliente(repos, 'pablo@mail.com');
    await assert.rejects(
      servicio.crear(cliente, con({ fecha_salida: '2026-11-26', fecha_regreso: '2026-11-30' })),
      { status: 400, message: 'La fecha de salida no puede ser anterior a hoy.' }
    );
  });

  test('el cliente solo lista sus solicitudes, con paginación por defecto', async () => {
    const { repos, servicio } = armar('2026-11-26T18:00:00Z');
    const pablo = await crearCliente(repos, 'pablo@mail.com');
    const ana = await crearCliente(repos, 'ana@mail.com');
    await servicio.crear(pablo, solicitudValida);
    await servicio.crear(ana, con({ destino: 'Salta' }));

    const resultado = await servicio.listar(pablo, {});
    assert.equal(resultado.total, 1);
    assert.equal(resultado.datos[0].destino, 'Bariloche');
    assert.equal(resultado.limite, PAGINA_LIMITE_POR_DEFECTO);
  });

  test('paginación: pedir 500 da el máximo, y la página 0 no existe', async () => {
    const { repos, servicio } = armar('2026-11-26T18:00:00Z');
    const pablo = await crearCliente(repos, 'pablo@mail.com');
    assert.equal((await servicio.listar(pablo, { limite: '500' })).limite, PAGINA_LIMITE_MAXIMO);
    await assert.rejects(servicio.listar(pablo, { pagina: '0' }), { status: 400 });
  });

  test('filtros del asesor: una búsqueda con solo espacios cuenta como vacía', async () => {
    const { repos, servicio } = armar('2026-11-26T18:00:00Z');
    const pablo = await crearCliente(repos, 'pablo@mail.com');
    await servicio.crear(pablo, solicitudValida);
    const asesor = { id: 99, rol: 'asesor' };
    assert.equal((await servicio.listar(asesor, { destino: '   ', cliente: ' ' })).total, 1);
  });

  test('un rol que no es cliente ni asesor no ve nada (403), y el historial es solo para asesores', async () => {
    const { repos, servicio } = armar('2026-11-26T18:00:00Z');
    const pablo = await crearCliente(repos, 'pablo@mail.com');
    const solicitud = await servicio.crear(pablo, solicitudValida);
    await assert.rejects(servicio.listar({ id: 77, rol: 'otro' }, {}), { status: 403 });
    await assert.rejects(servicio.obtenerDetalle({ id: 77, rol: 'otro' }, solicitud.id), { status: 403 });
    await assert.rejects(servicio.historialDelCliente(pablo, pablo.id), { status: 403 });
    assert.equal((await servicio.historialDelCliente({ id: 99, rol: 'asesor' }, pablo.id)).solicitudes.length, 1);
  });

  test('un cliente no puede ver la solicitud de otro', async () => {
    const { repos, servicio } = armar('2026-11-26T18:00:00Z');
    const pablo = await crearCliente(repos, 'pablo@mail.com');
    const ana = await crearCliente(repos, 'ana@mail.com');
    const deAna = await servicio.crear(ana, solicitudValida);
    await assert.rejects(servicio.obtenerDetalle(pablo, deAna.id), { status: 403 });
  });
});
