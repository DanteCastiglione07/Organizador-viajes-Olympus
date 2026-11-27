// Recibe los pedidos HTTP de registro e inicio de sesión y arma la respuesta.
function crearAuthController(authService) {
  async function registrar(req, res) {
    res.status(201).json(await authService.registrar(req.body));
  }

  async function iniciarSesion(req, res) {
    res.json(await authService.iniciarSesion(req.body));
  }

  async function perfil(req, res) {
    res.json({ usuario: await authService.obtenerPerfil(req.usuario.id) });
  }

  return { registrar, iniciarSesion, perfil };
}

module.exports = { crearAuthController };
