// Lee la configuración del archivo .env. Ninguna clave ni contraseña está escrita en el código.
require('dotenv').config();
const { IA_MODELO_POR_DEFECTO } = require('./reglas');

const entorno = {
  puerto: Number(process.env.PORT) || 3000,
  // Dirección desde la que se permite usar la API (CORS)
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  jwtSecreto: process.env.JWT_SECRET || '',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'organizador_viajes'
  },
  ia: {
    clave: process.env.ANTHROPIC_API_KEY || '',
    modelo: process.env.IA_MODELO || IA_MODELO_POR_DEFECTO
  }
};

module.exports = entorno;
