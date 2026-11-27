// Arma la aplicación Express con sus dependencias (repositorios, reloj e IA).
// Recibe las dependencias desde afuera: en producción son las reales y en los tests son de prueba.
const path = require('path');
const express = require('express');
const cors = require('cors');

const { crearAuthService } = require('./services/auth.service');
const { crearSolicitudesService } = require('./services/solicitudes.service');
const { crearPropuestasService } = require('./services/propuestas.service');
const { crearAuthController } = require('./controllers/auth.controller');
const { crearSolicitudesController } = require('./controllers/solicitudes.controller');
const { crearPropuestasController } = require('./controllers/propuestas.controller');
const { crearAutenticacion } = require('./middlewares/autenticacion');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');
const { crearRutas } = require('./routes/rutas');
const { CUERPO_PEDIDO_MAXIMO } = require('./config/reglas');

function crearApp({ usuariosRepo, solicitudesRepo, propuestasRepo, reloj, ia, jwtSecreto, frontendUrl }) {
  const authService = crearAuthService({ usuariosRepo, jwtSecreto });
  const solicitudesService = crearSolicitudesService({ solicitudesRepo, propuestasRepo, usuariosRepo, reloj });
  const propuestasService = crearPropuestasService({ solicitudesRepo, propuestasRepo, reloj, ia });

  const app = express();
  // CORS: solo la dirección del frontend configurada en FRONTEND_URL puede usar la API desde el navegador.
  app.use(cors({ origin: frontendUrl }));
  app.use(express.json({ limit: CUERPO_PEDIDO_MAXIMO }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use(
    '/api',
    crearRutas({
      controllers: {
        auth: crearAuthController(authService),
        solicitudes: crearSolicitudesController(solicitudesService),
        propuestas: crearPropuestasController(propuestasService)
      },
      autenticacion: crearAutenticacion(authService)
    })
  );
  app.use('/api', rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}

module.exports = { crearApp };
