// Tests contra MySQL de verdad (npm run test:db). Necesitan XAMPP con MySQL encendido.
// Usan una base aparte, "organizador_viajes_test", que se borra y se crea de nuevo cada vez.
// Revisan lo que los dobles en memoria no pueden probar: SQL real, transacciones y las reglas de la base.
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');

const entorno = require('../../src/config/entorno');
const { crearPool } = require('../../src/config/db');
const { crearBase } = require('../../database/init');
const { crearUsuariosRepository } = require('../../src/repositories/usuarios.repository');
const { crearSolicitudesRepository } = require('../../src/repositories/solicitudes.repository');
const { crearPropuestasRepository } = require('../../src/repositories/propuestas.repository');
const { crearApp } = require('../../src/app');
const { crearRelojFijo } = require('../../src/utils/reloj');
const { crearIAFalsa } = require('../dobles/servidorDePrueba');

const BASE_DE_PRUEBA = process.env.DB_NAME_TEST || 'organizador_viajes_test';

let pool;
let usuarios;
let solicitudes;
let propuestas;

before(async () => {
  await crearBase(BASE_DE_PRUEBA);
  pool = crearPool({ ...entorno.db, database: BASE_DE_PRUEBA });
  usuarios = crearUsuariosRepository(pool);
  solicitudes = crearSolicitudesRepository(pool);
  propuestas = crearPropuestasRepository(pool);
});
after(() => pool.end());

const diasDePrueba = [
  { numero_dia: 1, fecha: '2027-07-12', actividades: 'Llegada', alojamiento: 'Hotel del Lago' },
  { numero_dia: 2, fecha: '2027-07-13', actividades: 'Cerro Catedral', alojamiento: null }
];
const costos = { costo_vuelo: 1200000, costo_alojamiento: 800000, costo_actividades: 300000, total: 2300000, generada_con_ia: false };

describe('usuarios en MySQL', () => {
  test('la contraseña queda encriptada y el email no se puede repetir', async () => {
    const pablo = await usuarios.buscarPorEmail('cliente@mail.com');
    assert.match(pablo.contrasena_hash, /^\$2[aby]\$/);
    assert.notEqual(pablo.contrasena_hash, 'cliente123');
    await assert.rejects(
      usuarios.crear({ nombre: 'Otro', email: 'cliente@mail.com', contrasenaHash: 'x', telefono: null, rol: 'cliente', agencia: null }),
      { status: 409 }
    );
  });
});

describe('solicitudes en MySQL', () => {
  test('los montos vuelven como número y los filtros no distinguen mayúsculas', async () => {
    const { filas, total } = await solicitudes.listar({ destino: 'bari', limite: 20, offset: 0 });
    assert.equal(total, 1);
    assert.equal(typeof filas[0].presupuesto, 'number');
    assert.equal(filas[0].cliente_email, 'cliente@mail.com');
  });

  test('paginación: de a 1 por página, la página 2 trae otra solicitud y el total no cambia', async () => {
    const pablo = await usuarios.buscarPorEmail('cliente@mail.com');
    const pagina1 = await solicitudes.listar({ idCliente: pablo.id, limite: 1, offset: 0 });
    const pagina2 = await solicitudes.listar({ idCliente: pablo.id, limite: 1, offset: 1 });
    assert.equal(pagina1.total, 2);
    assert.notEqual(pagina1.filas[0].id, pagina2.filas[0].id);
  });

  test('inyección SQL: lo que escribe el usuario se busca como texto, no se ejecuta', async () => {
    const ataque = await solicitudes.listar({ destino: "' OR '1'='1", limite: 20, offset: 0 });
    assert.equal(ataque.total, 0);
    const comodin = await solicitudes.listar({ destino: '%', limite: 20, offset: 0 });
    assert.equal(comodin.total, 0);
  });
});

describe('propuestas en MySQL (transacciones)', () => {
  test('crear un borrador guarda la propuesta, sus días y el estado de la solicitud juntos', async () => {
    const laura = await usuarios.buscarPorEmail('asesora@agencia.com');
    const salta = (await solicitudes.listar({ destino: 'Salta', limite: 1, offset: 0 })).filas[0];
    const borrador = await propuestas.crearBorrador({
      idSolicitud: salta.id,
      idAsesor: laura.id,
      version: 1,
      ...costos,
      dias: diasDePrueba,
      estadoSolicitud: 'en preparación'
    });
    assert.equal(borrador.total, 2300000);
    assert.deepEqual(borrador.dias.map((d) => d.numero_dia), [1, 2]);
    assert.equal((await solicitudes.buscarPorId(salta.id)).estado, 'en preparación');
    assert.equal((await solicitudes.listarPorCliente(salta.id_cliente))[0].cantidad_propuestas, 1);
  });

  test('si dos asesores guardan la misma versión, el segundo recibe 409 y no queda nada a medias', async () => {
    const laura = await usuarios.buscarPorEmail('asesora@agencia.com');
    const salta = (await solicitudes.listar({ destino: 'Salta', limite: 1, offset: 0 })).filas[0];
    await assert.rejects(
      propuestas.crearBorrador({ idSolicitud: salta.id, idAsesor: laura.id, version: 1, ...costos, dias: diasDePrueba, estadoSolicitud: 'en preparación' }),
      { status: 409 }
    );
    const [[{ cantidad }]] = await pool.query('SELECT COUNT(*) AS cantidad FROM dias_itinerario');
    assert.equal(Number(cantidad), 2);
  });

  test('cambiar de estado con el estado anterior equivocado da 409 y deshace todo', async () => {
    const salta = (await solicitudes.listar({ destino: 'Salta', limite: 1, offset: 0 })).filas[0];
    const [borrador] = await propuestas.listarPorSolicitud(salta.id);
    await assert.rejects(
      propuestas.cambiarEstado(borrador.id, { estadoAnterior: 'enviada', estado: 'aceptada', idSolicitud: salta.id, estadoSolicitud: 'aceptada' }),
      { status: 409 }
    );
    assert.equal((await solicitudes.buscarPorId(salta.id)).estado, 'en preparación');
  });

  test('editar reemplaza los días y eliminar el borrador borra también sus días', async () => {
    const salta = (await solicitudes.listar({ destino: 'Salta', limite: 1, offset: 0 })).filas[0];
    const [borrador] = await propuestas.listarPorSolicitud(salta.id);
    const editado = await propuestas.actualizarBorrador(borrador.id, { ...costos, dias: [diasDePrueba[1]] });
    assert.deepEqual(editado.dias.map((d) => d.numero_dia), [2]);
    await propuestas.eliminarBorrador(borrador.id, { idSolicitud: salta.id, estadoSolicitud: 'nueva' });
    const [[{ cantidad }]] = await pool.query('SELECT COUNT(*) AS cantidad FROM dias_itinerario WHERE id_propuesta = ?', [borrador.id]);
    assert.equal(Number(cantidad), 0);
    assert.equal((await solicitudes.buscarPorId(salta.id)).estado, 'nueva');
  });
});

describe('API completa con MySQL', () => {
  test('login con los usuarios de ejemplo, solicitud, propuesta enviada y aceptada', async () => {
    const app = crearApp({
      usuariosRepo: usuarios,
      solicitudesRepo: solicitudes,
      propuestasRepo: propuestas,
      reloj: crearRelojFijo('2026-11-26T18:00:00Z'),
      ia: crearIAFalsa(),
      jwtSecreto: 'secreto-solo-para-tests',
      frontendUrl: 'http://localhost:3000'
    });
    const servidor = await new Promise((resolver) => {
      const s = app.listen(0, () => resolver(s));
    });
    const url = `http://127.0.0.1:${servidor.address().port}/api`;
    const pedir = async (metodo, ruta, token, cuerpo) => {
      const r = await fetch(url + ruta, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
      });
      return { status: r.status, cuerpo: await r.json() };
    };
    try {
      const cliente = (await pedir('POST', '/auth/login', null, { email: 'cliente@mail.com', contrasena: 'cliente123' })).cuerpo.token;
      const asesor = (await pedir('POST', '/auth/login', null, { email: 'asesora@agencia.com', contrasena: 'asesor123' })).cuerpo.token;

      const ataque = await pedir('POST', '/solicitudes', cliente, { destino: 'x', fecha_salida: { toString: 1 } });
      assert.equal(ataque.status, 400);

      const creada = await pedir('POST', '/solicitudes', cliente, {
        destino: 'Ushuaia', fecha_salida: '2027-08-01', fecha_regreso: '2027-08-03', pasajeros: '2', presupuesto: '1800000', preferencias: 'glaciares'
      });
      assert.equal(creada.status, 201);
      const id = creada.cuerpo.solicitud.id;

      const borrador = await pedir('POST', `/solicitudes/${id}/propuestas`, asesor, {
        costo_vuelo: '700000', costo_alojamiento: '600000', costo_actividades: '250000.50', dias: [{ numero_dia: 1, actividades: 'Tren del Fin del Mundo' }]
      });
      assert.equal(borrador.cuerpo.propuesta.total, 1550000.5);
      await pedir('POST', `/propuestas/${borrador.cuerpo.propuesta.id}/enviar`, asesor);
      const aceptada = await pedir('POST', `/propuestas/${borrador.cuerpo.propuesta.id}/aceptar`, cliente);
      assert.equal(aceptada.cuerpo.propuesta.estado, 'aceptada');
      assert.equal(aceptada.cuerpo.propuesta.fecha_envio, '2026-11-26 15:00:00');
    } finally {
      await new Promise((resolver) => servidor.close(resolver));
    }
  });
});
