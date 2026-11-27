// Crea la base con las tablas y algunos datos de ejemplo para probar la página.
// Ojo: si la base ya existe, la borra y la vuelve a crear.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const entorno = require('../src/config/entorno');
const { BCRYPT_RONDAS } = require('../src/config/reglas');

// Usuarios de prueba (las contraseñas se encriptan al cargarlas).
const USUARIOS_DE_EJEMPLO = [
  { nombre: 'Pablo Gimenez', email: 'cliente@mail.com', contrasena: 'cliente123', telefono: '11 0000 0000', rol: 'cliente', agencia: null },
  { nombre: 'Ana Torres', email: 'ana@mail.com', contrasena: 'cliente123', telefono: '11 2222 2222', rol: 'cliente', agencia: null },
  { nombre: 'Laura Medina', email: 'asesora@agencia.com', contrasena: 'asesor123', telefono: '11 1111 1111', rol: 'asesor', agencia: 'Viajes del Sur' }
];

const SOLICITUDES_DE_EJEMPLO = [
  { email: 'cliente@mail.com', destino: 'Bariloche', salida: '2027-07-12', regreso: '2027-07-16', pasajeros: 4, presupuesto: 2500000, preferencias: 'Nieve, actividades para chicos' },
  { email: 'cliente@mail.com', destino: 'Mendoza', salida: '2027-03-10', regreso: '2027-03-13', pasajeros: 2, presupuesto: 900000, preferencias: 'Bodegas y caminatas' },
  { email: 'ana@mail.com', destino: 'Salta', salida: '2027-05-01', regreso: '2027-05-05', pasajeros: 3, presupuesto: 1500000, preferencias: 'Paisajes y comida regional' }
];

async function crearBase(nombreBase = entorno.db.database) {
  const conexion = await mysql.createConnection({ ...entorno.db, database: undefined, multipleStatements: true });
  try {
    await conexion.query(
      `DROP DATABASE IF EXISTS \`${nombreBase}\`;
       CREATE DATABASE \`${nombreBase}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
       USE \`${nombreBase}\`;`
    );
    await conexion.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

    const ids = {};
    for (const usuario of USUARIOS_DE_EJEMPLO) {
      const [resultado] = await conexion.query(
        'INSERT INTO usuarios (nombre, email, contrasena_hash, telefono, rol, agencia) VALUES (?, ?, ?, ?, ?, ?)',
        [usuario.nombre, usuario.email, await bcrypt.hash(usuario.contrasena, BCRYPT_RONDAS), usuario.telefono, usuario.rol, usuario.agencia]
      );
      ids[usuario.email] = resultado.insertId;
    }
    for (const s of SOLICITUDES_DE_EJEMPLO) {
      await conexion.query(
        `INSERT INTO solicitudes (id_cliente, destino, fecha_salida, fecha_regreso, pasajeros, presupuesto, preferencias)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ids[s.email], s.destino, s.salida, s.regreso, s.pasajeros, s.presupuesto, s.preferencias]
      );
    }
  } finally {
    await conexion.end();
  }
}

if (require.main === module) {
  crearBase()
    .then(() => {
      console.log(`Base "${entorno.db.database}" creada con datos de ejemplo.`);
      console.log('Usuarios: cliente@mail.com / cliente123 · ana@mail.com / cliente123 · asesora@agencia.com / asesor123');
    })
    .catch((error) => {
      console.error('No se pudo crear la base:', error.message);
      process.exit(1);
    });
}

module.exports = { crearBase, USUARIOS_DE_EJEMPLO, SOLICITUDES_DE_EJEMPLO };
