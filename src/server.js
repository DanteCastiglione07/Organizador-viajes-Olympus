// Levanta el servidor con las dependencias reales: MySQL, el reloj del sistema y la IA.
const entorno = require('./config/entorno');
const { crearPool } = require('./config/db');
const { crearApp } = require('./app');
const { crearUsuariosRepository } = require('./repositories/usuarios.repository');
const { crearSolicitudesRepository } = require('./repositories/solicitudes.repository');
const { crearPropuestasRepository } = require('./repositories/propuestas.repository');
const { crearIAService } = require('./services/ia.service');
const { crearRelojDelSistema } = require('./utils/reloj');

if (!entorno.jwtSecreto) {
  console.error('Falta JWT_SECRET en el archivo .env. Copiá .env.example como .env y completalo.');
  process.exit(1);
}

const pool = crearPool(entorno.db);
const app = crearApp({
  usuariosRepo: crearUsuariosRepository(pool),
  solicitudesRepo: crearSolicitudesRepository(pool),
  propuestasRepo: crearPropuestasRepository(pool),
  reloj: crearRelojDelSistema(),
  ia: crearIAService(entorno.ia),
  jwtSecreto: entorno.jwtSecreto,
  frontendUrl: entorno.frontendUrl
});

app.listen(entorno.puerto, () => {
  console.log(`Organizador Inteligente de Viajes en http://localhost:${entorno.puerto}`);
  if (!entorno.ia.clave) console.log('Aviso: sin ANTHROPIC_API_KEY el borrador con IA no está disponible (se arma a mano).');
});
