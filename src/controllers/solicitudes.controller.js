// Recibe los pedidos HTTP de solicitudes y arma la respuesta. Las reglas están en el servicio.
const { leerId } = require('./leerId');

function crearSolicitudesController(solicitudesService) {
  // POST /api/solicitudes (cliente)
  async function crear(req, res) {
    const solicitud = await solicitudesService.crear(req.usuario, req.body);
    res.status(201).json({
      solicitud,
      mensaje: 'Solicitud enviada. Un asesor la va a revisar y te va a mandar la propuesta.'
    });
  }

  // GET /api/solicitudes (cliente: las suyas / asesor: todas, con filtros y paginación)
  async function listar(req, res) {
    res.json(await solicitudesService.listar(req.usuario, req.query));
  }

  // GET /api/solicitudes/:id
  async function detalle(req, res) {
    res.json(await solicitudesService.obtenerDetalle(req.usuario, leerId(req.params.id)));
  }

  // GET /api/clientes/:id/historial (asesor)
  async function historial(req, res) {
    res.json(await solicitudesService.historialDelCliente(req.usuario, leerId(req.params.id)));
  }

  return { crear, listar, detalle, historial };
}

module.exports = { crearSolicitudesController };
