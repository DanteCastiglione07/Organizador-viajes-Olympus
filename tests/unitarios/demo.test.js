// Tests de las dos piezas propias de la demo sin servidor (carpeta demo/):
// guardar y recuperar los datos del navegador, y el token que reemplaza a jsonwebtoken.
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');

const { crearRepositoriosEnMemoria } = require('../dobles/repositoriosEnMemoria');
const tokenLocal = require('../../demo/fuente/token-local');

const usuario = { nombre: 'Ana', email: 'ana@mail.com', contrasenaHash: 'x', telefono: null, rol: 'cliente', agencia: null };
const solicitud = (destino) => ({
  destino,
  fecha_salida: '2027-05-01',
  fecha_regreso: '2027-05-03',
  pasajeros: 2,
  presupuesto: 100000,
  preferencias: ''
});

describe('Demo: datos guardados en el navegador', () => {
  test('al recargar se recupera todo y los ids nuevos no se repiten', async () => {
    const antes = crearRepositoriosEnMemoria();
    const ana = await antes.usuariosRepo.crear(usuario);
    await antes.solicitudesRepo.crear({ idCliente: ana.id, ...solicitud('Salta') });

    // Como si pasara por localStorage: se guarda como texto y se vuelve a leer.
    const guardado = JSON.parse(JSON.stringify(antes.exportarEstado()));
    const despues = crearRepositoriosEnMemoria(guardado);

    assert.equal((await despues.usuariosRepo.buscarPorEmail('ana@mail.com')).id, ana.id);
    const nueva = await despues.solicitudesRepo.crear({ idCliente: ana.id, ...solicitud('Jujuy') });
    assert.equal(nueva.id, 2);
    const { filas } = await despues.solicitudesRepo.listar({ limite: 10, offset: 0 });
    assert.deepEqual(filas.map((f) => f.destino), ['Jujuy', 'Salta']); // la más nueva primero, como en la base
  });

  test('lo que se exporta es una copia: cambiarla no toca los datos', async () => {
    const repos = crearRepositoriosEnMemoria();
    await repos.usuariosRepo.crear(usuario);
    repos.exportarEstado().tablas.usuarios[0].nombre = 'Otro';
    assert.equal((await repos.usuariosRepo.buscarPorEmail('ana@mail.com')).nombre, 'Ana');
  });
});

describe('Demo: token que reemplaza a jsonwebtoken', () => {
  test('caso correcto: se firma y se lee lo mismo', () => {
    const token = tokenLocal.sign({ sub: 3, rol: 'asesor', nombre: 'Laura Medina' }, 'secreto', { expiresIn: '8h' });
    const datos = tokenLocal.verify(token, 'secreto');
    assert.equal(datos.sub, 3);
    assert.equal(datos.rol, 'asesor');
    assert.equal(datos.nombre, 'Laura Medina');
    assert.equal(datos.exp - datos.iat, 8 * 3600);
  });

  test('inválido: si se cambia el rol a mano o la clave no es la misma, se rechaza', () => {
    const token = tokenLocal.sign({ sub: 1, rol: 'cliente' }, 'secreto');
    const [cuerpo, firma] = token.split('.');
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64').toString());
    const cuerpoTrucho = Buffer.from(JSON.stringify({ ...datos, rol: 'asesor' })).toString('base64');
    assert.throws(() => tokenLocal.verify(`${cuerpoTrucho}.${firma}`, 'secreto'));
    assert.throws(() => tokenLocal.verify(token, 'otra-clave'));
    assert.throws(() => tokenLocal.verify('cualquier-cosa', 'secreto'));
  });

  test('límite: un token vencido se rechaza', () => {
    const token = tokenLocal.sign({ sub: 1 }, 'secreto', { expiresIn: '0s' });
    const [cuerpo] = token.split('.');
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64').toString());
    assert.equal(datos.exp, datos.iat);
    // Uno que venció hace un segundo.
    const vencido = tokenLocal.sign({ sub: 1 }, 'secreto', { expiresIn: '-1' });
    assert.throws(() => tokenLocal.verify(vencido, 'secreto'), /vencido/);
  });
});
