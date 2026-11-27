// Tests de integración HTTP: levantan la app real y le hacen pedidos como el navegador.
// Revisan permisos (401 / 403), errores (400 / 404 / 409 / 503), CORS y el recorrido completo de un viaje.
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { levantarServidor, FRONTEND_URL } = require('../dobles/servidorDePrueba');
const { crearIAService } = require('../../src/services/ia.service');

const solicitudValida = {
  destino: 'Bariloche',
  fecha_salida: '2027-07-12',
  fecha_regreso: '2027-07-14',
  pasajeros: 4,
  presupuesto: '2500000',
  preferencias: 'nieve, actividades para chicos'
};

describe('API: sesión y permisos', () => {
  let srv;
  let cliente;
  let otraCliente;
  let asesor;

  before(async () => {
    srv = await levantarServidor();
    cliente = await srv.registrar({ nombre: 'Pablo Gimenez', email: 'pablo@mail.com', rol: 'cliente' });
    otraCliente = await srv.registrar({ nombre: 'Ana Torres', email: 'ana@mail.com', rol: 'cliente' });
    asesor = await srv.registrar({ nombre: 'Laura Medina', email: 'laura@agencia.com', rol: 'asesor', agencia: 'Viajes del Sur' });
  });
  after(() => srv.cerrar());

  test('registro: la respuesta nunca trae la contraseña; email repetido da 409; datos mal dan 400', async () => {
    assert.equal(cliente.usuario.rol, 'cliente');
    assert.equal(cliente.usuario.contrasena_hash, undefined);
    assert.equal((await srv.pedir('POST', '/api/auth/registro', { cuerpo: { nombre: 'X', email: 'PABLO@mail.com', contrasena: 'clave-segura', rol: 'cliente' } })).status, 409);
    assert.equal((await srv.pedir('POST', '/api/auth/registro', { cuerpo: { nombre: 'X', email: 'x@mail.com', contrasena: 'corta', rol: 'cliente' } })).status, 400);
    assert.equal((await srv.pedir('POST', '/api/auth/registro', { cuerpo: { nombre: 'X', email: 'y@mail.com', contrasena: 'clave-segura', rol: 'asesor' } })).status, 400);
  });

  test('login: bien da 200; mal da 401 con el mismo mensaje exista o no el email', async () => {
    const bien = await srv.pedir('POST', '/api/auth/login', { cuerpo: { email: 'pablo@mail.com', contrasena: 'clave-segura' } });
    assert.equal(bien.status, 200);
    const malClave = await srv.pedir('POST', '/api/auth/login', { cuerpo: { email: 'pablo@mail.com', contrasena: 'otra-clave' } });
    const noExiste = await srv.pedir('POST', '/api/auth/login', { cuerpo: { email: 'nadie@mail.com', contrasena: 'otra-clave' } });
    assert.equal(malClave.status, 401);
    assert.equal(malClave.cuerpo.error.mensaje, noExiste.cuerpo.error.mensaje);
  });

  test('sin token o con un token falso: 401', async () => {
    assert.equal((await srv.pedir('GET', '/api/solicitudes')).status, 401);
    assert.equal((await srv.pedir('GET', '/api/solicitudes', { token: 'inventado' })).status, 401);
    assert.equal((await srv.pedir('GET', '/api/auth/yo', { token: cliente.token })).cuerpo.usuario.email, 'pablo@mail.com');
  });

  test('rol equivocado: 403 (el cliente no arma propuestas, el asesor no carga solicitudes)', async () => {
    const creada = await srv.pedir('POST', '/api/solicitudes', { token: cliente.token, cuerpo: solicitudValida });
    assert.equal(creada.status, 201);
    const id = creada.cuerpo.solicitud.id;
    assert.equal((await srv.pedir('POST', `/api/solicitudes/${id}/propuestas`, { token: cliente.token, cuerpo: {} })).status, 403);
    assert.equal((await srv.pedir('POST', '/api/solicitudes', { token: asesor.token, cuerpo: solicitudValida })).status, 403);
    assert.equal((await srv.pedir('GET', `/api/clientes/${cliente.usuario.id}/historial`, { token: cliente.token })).status, 403);
    assert.equal((await srv.pedir('GET', `/api/clientes/${cliente.usuario.id}/historial`, { token: asesor.token })).status, 200);
  });

  test('un cliente no ve las solicitudes de otro, ni cambiando el número en la URL', async () => {
    const deAna = await srv.pedir('POST', '/api/solicitudes', { token: otraCliente.token, cuerpo: { ...solicitudValida, destino: 'Salta' } });
    const intento = await srv.pedir('GET', `/api/solicitudes/${deAna.cuerpo.solicitud.id}`, { token: cliente.token });
    assert.equal(intento.status, 403);
    const listado = await srv.pedir('GET', '/api/solicitudes', { token: cliente.token });
    assert.ok(listado.cuerpo.datos.every((s) => s.id_cliente === cliente.usuario.id));
  });
});

describe('API: errores y robustez', () => {
  let srv;
  let cliente;
  let asesor;

  before(async () => {
    srv = await levantarServidor();
    cliente = await srv.registrar({ nombre: 'Pablo', email: 'pablo@mail.com', rol: 'cliente' });
    asesor = await srv.registrar({ nombre: 'Laura', email: 'laura@agencia.com', rol: 'asesor', agencia: 'Viajes del Sur' });
  });
  after(() => srv.cerrar());

  test('un dato armado a propósito da 400 y el servidor sigue andando (antes se apagaba)', async () => {
    const ataque = await srv.pedir('POST', '/api/solicitudes', {
      token: cliente.token,
      cuerpo: { destino: 'Roma', fecha_salida: { toString: 1, valueOf: 1 }, fecha_regreso: '2027-07-19', pasajeros: 2, presupuesto: 100 }
    });
    assert.equal(ataque.status, 400);
    assert.equal((await srv.pedir('GET', '/api/salud')).status, 200);
  });

  test('JSON mal escrito, id que no es número y ruta que no existe: siempre JSON', async () => {
    const roto = await srv.pedir('POST', '/api/solicitudes', { token: cliente.token, crudo: '{"destino": ' });
    assert.equal(roto.status, 400);
    assert.equal(roto.cuerpo.error.codigo, 'JSON_INVALIDO');
    assert.equal((await srv.pedir('GET', '/api/solicitudes/abc', { token: cliente.token })).status, 400);
    assert.equal((await srv.pedir('GET', '/api/solicitudes/999', { token: cliente.token })).status, 404);
    assert.equal((await srv.pedir('GET', '/api/no-existe')).cuerpo.error.codigo, 'RUTA_NO_ENCONTRADA');
  });

  test('paginación del panel: máximo 100 por página; página 0 o estado inventado dan 400', async () => {
    assert.equal((await srv.pedir('GET', '/api/solicitudes?limite=500', { token: asesor.token })).cuerpo.limite, 100);
    assert.equal((await srv.pedir('GET', '/api/solicitudes?pagina=0', { token: asesor.token })).status, 400);
    assert.equal((await srv.pedir('GET', '/api/solicitudes?estado=borrada', { token: asesor.token })).status, 400);
  });

  test('CORS: la API solo habilita al frontend configurado en FRONTEND_URL', async () => {
    const respuesta = await srv.pedir('GET', '/api/salud', { encabezados: { Origin: 'http://sitio-malo.com' } });
    assert.equal(respuesta.encabezados.get('access-control-allow-origin'), FRONTEND_URL);
  });
});

describe('API: recorrido completo de un viaje', () => {
  let srv;
  let cliente;
  let asesor;

  before(async () => {
    srv = await levantarServidor();
    cliente = await srv.registrar({ nombre: 'Pablo Gimenez', email: 'pablo@mail.com', rol: 'cliente' });
    asesor = await srv.registrar({ nombre: 'Laura Medina', email: 'laura@agencia.com', rol: 'asesor', agencia: 'Viajes del Sur' });
  });
  after(() => srv.cerrar());

  test('cliente pide → asesor arma con IA → envía → cliente pide cambios → versión 2 → acepta', async () => {
    const { pedir } = srv;
    const id = (await pedir('POST', '/api/solicitudes', { token: cliente.token, cuerpo: solicitudValida })).cuerpo.solicitud.id;

    // El asesor la encuentra con los filtros del panel
    const panel = await pedir('GET', '/api/solicitudes?destino=bari&estado=nueva', { token: asesor.token });
    assert.deepEqual(panel.cuerpo.datos.map((s) => s.id), [id]);

    // Borrador con IA: sugiere actividades por día, sin precios y sin guardar nada
    const ia = await pedir('POST', `/api/solicitudes/${id}/borrador-ia`, { token: asesor.token });
    assert.equal(ia.status, 200);
    assert.equal(ia.cuerpo.dias.length, 3);

    // El asesor completa los costos y guarda el borrador
    const borrador = await pedir('POST', `/api/solicitudes/${id}/propuestas`, {
      token: asesor.token,
      cuerpo: { costo_vuelo: '1200000', costo_alojamiento: '1000000', costo_actividades: '600000', generada_con_ia: true, dias: ia.cuerpo.dias }
    });
    assert.equal(borrador.status, 201);
    assert.equal(borrador.cuerpo.propuesta.total, 2800000);
    assert.equal(borrador.cuerpo.propuesta.supera_presupuesto, true);

    // Mientras sea borrador, el cliente no la ve
    assert.equal((await pedir('GET', `/api/solicitudes/${id}`, { token: cliente.token })).cuerpo.propuestas.length, 0);

    // El asesor baja el vuelo, la vuelve a guardar y la envía
    const v1 = borrador.cuerpo.propuesta.id;
    const editada = await pedir('PUT', `/api/propuestas/${v1}`, {
      token: asesor.token,
      cuerpo: { costo_vuelo: '900000', costo_alojamiento: '1000000', costo_actividades: '600000', generada_con_ia: true, dias: ia.cuerpo.dias }
    });
    assert.equal(editada.cuerpo.propuesta.supera_presupuesto, false);
    assert.equal((await pedir('POST', `/api/propuestas/${v1}/enviar`, { token: asesor.token })).cuerpo.propuesta.estado, 'enviada');

    // El cliente la ve y pide cambios
    const vista = await pedir('GET', `/api/solicitudes/${id}`, { token: cliente.token });
    assert.equal(vista.cuerpo.propuestas.length, 1);
    const cambios = await pedir('POST', `/api/propuestas/${v1}/pedir-cambios`, { token: cliente.token, cuerpo: { comentario: 'Un hotel más cerca del centro' } });
    assert.equal(cambios.cuerpo.propuesta.estado, 'cambios pedidos');

    // Versión 2: se envía y el cliente la acepta
    const v2 = (await pedir('POST', `/api/solicitudes/${id}/propuestas`, {
      token: asesor.token,
      cuerpo: { costo_vuelo: 900000, costo_alojamiento: 1100000, costo_actividades: 400000, dias: [{ numero_dia: 1, actividades: 'Llegada' }] }
    })).cuerpo.propuesta;
    assert.equal(v2.version, 2);
    await pedir('POST', `/api/propuestas/${v2.id}/enviar`, { token: asesor.token });
    assert.equal((await pedir('POST', `/api/propuestas/${v2.id}/aceptar`, { token: cliente.token })).status, 200);

    const final = await pedir('GET', `/api/solicitudes/${id}`, { token: cliente.token });
    assert.equal(final.cuerpo.estado, 'aceptada');
    assert.deepEqual(final.cuerpo.propuestas.map((p) => p.estado), ['cambios pedidos', 'aceptada']);

    // Ya respondida: no se puede volver a responder ni crear otra
    assert.equal((await pedir('POST', `/api/propuestas/${v2.id}/aceptar`, { token: cliente.token })).status, 409);
    assert.equal((await pedir('POST', `/api/solicitudes/${id}/propuestas`, { token: asesor.token, cuerpo: {} })).status, 409);

    // El historial del cliente lo muestra
    const historial = await pedir('GET', `/api/clientes/${cliente.usuario.id}/historial`, { token: asesor.token });
    assert.equal(historial.cuerpo.solicitudes[0].cantidad_propuestas, 2);
  });

  test('sin IA configurada, el botón responde 503 con un mensaje para armarlo a mano', async () => {
    const sinIA = await levantarServidor({ ia: crearIAService({ clave: '' }) });
    try {
      const c = await sinIA.registrar({ nombre: 'Pablo', email: 'pablo@mail.com', rol: 'cliente' });
      const a = await sinIA.registrar({ nombre: 'Laura', email: 'laura@agencia.com', rol: 'asesor', agencia: 'Viajes del Sur' });
      const id = (await sinIA.pedir('POST', '/api/solicitudes', { token: c.token, cuerpo: solicitudValida })).cuerpo.solicitud.id;
      const respuesta = await sinIA.pedir('POST', `/api/solicitudes/${id}/borrador-ia`, { token: a.token });
      assert.equal(respuesta.status, 503);
      assert.match(respuesta.cuerpo.error.mensaje, /a mano/);
    } finally {
      await sinIA.cerrar();
    }
  });
});
