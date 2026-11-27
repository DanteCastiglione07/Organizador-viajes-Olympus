// Tests unitarios de las propuestas: total calculado por el servidor, días del itinerario
// y el recorrido de estados (borrador → enviada → cambios pedidos → nueva versión → aceptada).
const { describe, test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const { crearPropuestasService } = require('../../src/services/propuestas.service');
const { crearRepositoriosEnMemoria } = require('../dobles/repositoriosEnMemoria');
const { crearRelojFijo } = require('../../src/utils/reloj');
const { crearIAFalsa } = require('../dobles/servidorDePrueba');

// 26/11/2026 a las 22:30 en Argentina (en UTC ya es 27/11)
const AHORA = '2026-11-27T01:30:00Z';

let repos;
let servicio;
let asesor;
let cliente;
let otroCliente;
let solicitud;

const propuestaValida = (cambios = {}) => ({
  costo_vuelo: 1200000,
  costo_alojamiento: '800000.50',
  costo_actividades: 300000,
  dias: [
    { numero_dia: 1, actividades: 'Llegada y paseo por el centro', alojamiento: 'Hotel del Lago' },
    { numero_dia: 2, actividades: 'Cerro Catedral' }
  ],
  ...cambios
});

beforeEach(async () => {
  repos = crearRepositoriosEnMemoria();
  servicio = crearPropuestasService({ ...repos, reloj: crearRelojFijo(AHORA), ia: crearIAFalsa() });
  const nuevoUsuario = (email, rol) =>
    repos.usuariosRepo.crear({ nombre: email, email, contrasenaHash: 'x', telefono: null, rol, agencia: rol === 'asesor' ? 'Viajes del Sur' : null });
  asesor = await nuevoUsuario('laura@agencia.com', 'asesor');
  cliente = await nuevoUsuario('pablo@mail.com', 'cliente');
  otroCliente = await nuevoUsuario('ana@mail.com', 'cliente');
  solicitud = await repos.solicitudesRepo.crear({
    idCliente: cliente.id,
    destino: 'Bariloche',
    fecha_salida: '2027-07-12',
    fecha_regreso: '2027-07-16', // 5 días
    pasajeros: 4,
    presupuesto: 2500000,
    preferencias: 'nieve'
  });
});

describe('caso correcto', () => {
  test('el total lo calcula el servidor, aunque el navegador mande otro', async () => {
    const propuesta = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida({ total: 1 }));
    assert.equal(propuesta.total, 2300000.5);
    assert.equal(propuesta.supera_presupuesto, false);
    assert.equal(propuesta.version, 1);
    assert.equal((await repos.solicitudesRepo.buscarPorId(solicitud.id)).estado, 'en preparación');
  });

  test('avisa si la propuesta se pasa del presupuesto del cliente', async () => {
    const propuesta = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida({ costo_vuelo: 2000000 }));
    assert.equal(propuesta.supera_presupuesto, true);
  });

  test('la fecha de cada día la pone el servidor a partir de la salida', async () => {
    const propuesta = await servicio.crearBorrador(
      asesor,
      solicitud.id,
      propuestaValida({ dias: [{ numero_dia: 3, actividades: 'Circuito Chico', fecha: '1999-01-01' }] })
    );
    assert.equal(propuesta.dias[0].fecha, '2027-07-14');
  });
});

describe('datos inválidos', () => {
  test('costos negativos, con más de 2 decimales o en letras', async () => {
    for (const costo_vuelo of [-1, 0.001, 'mil']) {
      await assert.rejects(servicio.crearBorrador(asesor, solicitud.id, propuestaValida({ costo_vuelo })), { status: 400 });
    }
  });

  test('un día que no está dentro del viaje, repetido o sin actividades', async () => {
    const casos = [
      [{ numero_dia: 6, actividades: 'x' }],
      [{ numero_dia: 1, actividades: 'x' }, { numero_dia: 1, actividades: 'y' }],
      [{ numero_dia: 1, actividades: '   ' }],
      []
    ];
    for (const dias of casos) {
      await assert.rejects(servicio.crearBorrador(asesor, solicitud.id, propuestaValida({ dias })), { status: 400 });
    }
  });
});

describe('casos límite', () => {
  test('costos en 0 sí se aceptan; el último día del viaje (5) también', async () => {
    const propuesta = await servicio.crearBorrador(
      asesor,
      solicitud.id,
      propuestaValida({ costo_vuelo: 0, costo_alojamiento: 0, costo_actividades: 0, dias: [{ numero_dia: 5, actividades: 'Regreso' }] })
    );
    assert.equal(propuesta.total, 0);
    assert.equal(propuesta.dias[0].fecha, '2027-07-16');
  });
});

describe('recorrido de estados', () => {
  test('no puede haber dos borradores para la misma solicitud', async () => {
    await servicio.crearBorrador(asesor, solicitud.id, propuestaValida());
    await assert.rejects(servicio.crearBorrador(asesor, solicitud.id, propuestaValida()), { status: 409 });
  });

  test('al enviar se guarda la hora de Argentina y ya no se puede editar', async () => {
    const borrador = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida());
    const enviada = await servicio.enviar(asesor, borrador.id);
    assert.equal(enviada.estado, 'enviada');
    assert.equal(enviada.fecha_envio, '2026-11-26 22:30:00');
    assert.equal((await repos.solicitudesRepo.buscarPorId(solicitud.id)).estado, 'enviada');
    await assert.rejects(servicio.editarBorrador(asesor, borrador.id, propuestaValida()), { status: 409 });
  });

  test('pedir cambios, armar la versión 2 y aceptarla', async () => {
    const v1 = await servicio.enviar(asesor, (await servicio.crearBorrador(asesor, solicitud.id, propuestaValida())).id);
    const conCambios = await servicio.pedirCambios(cliente, v1.id, { comentario: 'Un hotel más cerca del centro' });
    assert.equal(conCambios.estado, 'cambios pedidos');
    assert.equal((await repos.solicitudesRepo.buscarPorId(solicitud.id)).estado, 'en preparación');

    const v2 = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida());
    assert.equal(v2.version, 2);
    await servicio.enviar(asesor, v2.id);
    const aceptada = await servicio.aceptar(cliente, v2.id);
    assert.equal(aceptada.estado, 'aceptada');
    assert.equal((await repos.solicitudesRepo.buscarPorId(solicitud.id)).estado, 'aceptada');
    await assert.rejects(servicio.crearBorrador(asesor, solicitud.id, propuestaValida()), { status: 409 });
  });

  test('pedir cambios sin comentario no se puede', async () => {
    const enviada = await servicio.enviar(asesor, (await servicio.crearBorrador(asesor, solicitud.id, propuestaValida())).id);
    await assert.rejects(servicio.pedirCambios(cliente, enviada.id, { comentario: '  ' }), { status: 400 });
  });

  test('otro cliente no puede responder, y un borrador no se puede responder', async () => {
    const borrador = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida());
    await assert.rejects(servicio.aceptar(cliente, borrador.id), { status: 404 });
    await servicio.enviar(asesor, borrador.id);
    await assert.rejects(servicio.aceptar(otroCliente, borrador.id), { status: 403 });
  });

  test('si se elimina la única propuesta, la solicitud vuelve a "nueva"', async () => {
    const borrador = await servicio.crearBorrador(asesor, solicitud.id, propuestaValida());
    await servicio.eliminarBorrador(asesor, borrador.id);
    assert.equal((await repos.solicitudesRepo.buscarPorId(solicitud.id)).estado, 'nueva');
  });
});

describe('borrador con IA', () => {
  test('devuelve un día por cada día del viaje, con su fecha, y no guarda nada', async () => {
    const resultado = await servicio.generarBorradorConIA(asesor, solicitud.id);
    assert.equal(resultado.generada_con_ia, true);
    assert.equal(resultado.dias.length, 5);
    assert.equal(resultado.dias[4].fecha, '2027-07-16');
    assert.equal((await repos.propuestasRepo.listarPorSolicitud(solicitud.id)).length, 0);
  });
});
