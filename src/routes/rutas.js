// Qué URL va a qué controller, y quién puede usar cada una.
const { Router } = require('express');
const { manejarAsync } = require('../middlewares/errores');
const { ROLES } = require('../config/reglas');

function crearRutas({ controllers, autenticacion }) {
  const { auth, solicitudes, propuestas } = controllers;
  const { autenticar, soloRol } = autenticacion;
  const soloCliente = [autenticar, soloRol(ROLES.CLIENTE)];
  const soloAsesor = [autenticar, soloRol(ROLES.ASESOR)];
  const r = Router();

  r.get('/salud', (req, res) => res.json({ estado: 'ok' }));

  // Sesión
  r.post('/auth/registro', manejarAsync(auth.registrar));
  r.post('/auth/login', manejarAsync(auth.iniciarSesion));
  r.get('/auth/yo', autenticar, manejarAsync(auth.perfil));

  // Solicitudes
  r.post('/solicitudes', soloCliente, manejarAsync(solicitudes.crear));
  r.get('/solicitudes', autenticar, manejarAsync(solicitudes.listar));
  r.get('/solicitudes/:id', autenticar, manejarAsync(solicitudes.detalle));
  r.get('/clientes/:id/historial', soloAsesor, manejarAsync(solicitudes.historial));

  // Propuestas (el asesor arma y envía)
  r.post('/solicitudes/:id/propuestas', soloAsesor, manejarAsync(propuestas.crearBorrador));
  r.post('/solicitudes/:id/borrador-ia', soloAsesor, manejarAsync(propuestas.generarConIA));
  r.put('/propuestas/:id', soloAsesor, manejarAsync(propuestas.editar));
  r.delete('/propuestas/:id', soloAsesor, manejarAsync(propuestas.eliminar));
  r.post('/propuestas/:id/enviar', soloAsesor, manejarAsync(propuestas.enviar));

  // Propuestas (el cliente responde)
  r.post('/propuestas/:id/aceptar', soloCliente, manejarAsync(propuestas.aceptar));
  r.post('/propuestas/:id/pedir-cambios', soloCliente, manejarAsync(propuestas.pedirCambios));

  return r;
}

module.exports = { crearRutas };
