// Protege las rutas: sin token válido responde 401; con un rol que no corresponde, 403.
const AppError = require('../utils/AppError');

function crearAutenticacion(authService) {
  // Lee "Authorization: Bearer <token>" y deja los datos del usuario en req.usuario.
  function autenticar(req, res, next) {
    const encabezado = req.get('authorization') || '';
    const [tipo, token] = encabezado.split(' ');
    if (tipo !== 'Bearer' || !token) return next(AppError.noAutenticado());
    try {
      req.usuario = authService.verificarToken(token);
      return next();
    } catch (error) {
      return next(error);
    }
  }

  function soloRol(rol) {
    return (req, res, next) => {
      if (!req.usuario) return next(AppError.noAutenticado());
      if (req.usuario.rol !== rol) return next(AppError.sinPermiso(`Esta acción es solo para el rol ${rol}.`));
      return next();
    };
  }

  return { autenticar, soloRol };
}

module.exports = { crearAutenticacion };
