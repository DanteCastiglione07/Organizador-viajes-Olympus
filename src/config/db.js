// Conexión a MySQL. El pool se crea una sola vez y se reutiliza en cada pedido.
const mysql = require('mysql2/promise');

function crearPool(configuracion) {
  return mysql.createPool({
    ...configuracion,
    charset: 'utf8mb4',
    dateStrings: true, // las fechas llegan como "2027-07-12" y no se corren por la zona horaria
    waitForConnections: true,
    connectionLimit: 10
  });
}

module.exports = { crearPool };
