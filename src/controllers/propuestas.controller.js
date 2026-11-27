// Recibe los pedidos HTTP de propuestas y arma la respuesta. Las reglas están en el servicio.
const { leerId } = require('./leerId');

function crearPropuestasController(propuestasService) {
  // POST /api/solicitudes/:id/propuestas (asesor)
  async function crearBorrador(req, res) {
    const propuesta = await propuestasService.crearBorrador(req.usuario, leerId(req.params.id), req.body);
    res.status(201).json({ propuesta });
  }

  // POST /api/solicitudes/:id/borrador-ia (asesor)
  async function generarConIA(req, res) {
    res.json(await propuestasService.generarBorradorConIA(req.usuario, leerId(req.params.id)));
  }

  // PUT /api/propuestas/:id (asesor)
  async function editar(req, res) {
    res.json({ propuesta: await propuestasService.editarBorrador(req.usuario, leerId(req.params.id), req.body) });
  }

  // DELETE /api/propuestas/:id (asesor)
  async function eliminar(req, res) {
    await propuestasService.eliminarBorrador(req.usuario, leerId(req.params.id));
    res.status(204).end();
  }

  // POST /api/propuestas/:id/enviar (asesor)
  async function enviar(req, res) {
    res.json({ propuesta: await propuestasService.enviar(req.usuario, leerId(req.params.id)) });
  }

  // POST /api/propuestas/:id/aceptar (cliente)
  async function aceptar(req, res) {
    res.json({ propuesta: await propuestasService.aceptar(req.usuario, leerId(req.params.id)) });
  }

  // POST /api/propuestas/:id/pedir-cambios (cliente)
  async function pedirCambios(req, res) {
    res.json({ propuesta: await propuestasService.pedirCambios(req.usuario, leerId(req.params.id), req.body) });
  }

  return { crearBorrador, generarConIA, editar, eliminar, enviar, aceptar, pedirCambios };
}

module.exports = { crearPropuestasController };
