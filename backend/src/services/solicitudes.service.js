import * as solicitudesRepo from '../repository/solicitudes.repository.js'
import * as perfilesRepo from '../repository/perfiles.repository.js'

// Los únicos tipos que acepta la tabla (los mismos del <select> del formulario)
const TIPOS_VALIDOS = ['equipo', 'material']

// Error con código HTTP: el controller lo usará para responder 400, 403, etc.
function errorHttp(status, mensaje) {
  const err = new Error(mensaje)
  err.status = status
  return err
}

// Fecha de hoy en Colombia, formato AAAA-MM-DD (para compararla con fecha_requerida)
function hoyColombia() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
}

// ===== Crear una solicitud =====
// "usuario" sale del token (req.usuario), NO del navegador.
// "datos" es lo que escribió la persona en el formulario.
export async function crear(usuario, datos) {
  const tipoSolicitud = datos.tipoSolicitud
  const nombreArticulo = String(datos.nombreArticulo ?? '').trim()
  const cantidad = String(datos.cantidad ?? '').trim()
  const fechaRequerida = datos.fechaRequerida

  // --- Validaciones (la misma idea de handleGuardar, pero ahora en el servidor) ---
  if (!TIPOS_VALIDOS.includes(tipoSolicitud)) {
    throw errorHttp(400, 'Tipo de solicitud no válido.')
  }
  if (!nombreArticulo || nombreArticulo.length > 150) {
    throw errorHttp(400, 'El nombre del artículo es obligatorio (máximo 150 caracteres).')
  }
  if (!cantidad || cantidad.length > 50) {
    throw errorHttp(400, 'La cantidad es obligatoria (máximo 50 caracteres).')
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaRequerida ?? '')) {
    throw errorHttp(400, 'La fecha no tiene un formato válido.')
  }
  if (fechaRequerida < hoyColombia()) {
    throw errorHttp(400, 'La fecha no puede ser anterior a hoy.')
  }

  // --- El solicitante lo ponemos NOSOTROS: nombre del perfil, o el correo si no hay ---
  const nombre = await perfilesRepo.obtenerNombre(usuario.id)

  return solicitudesRepo.crear({
    solicitante: nombre || usuario.correo,
    tipoSolicitud,
    nombreArticulo,
    cantidad,
    fechaRequerida,
    userId: usuario.id,   // viene del token verificado
  })
}

// ===== Listar =====
// El administrador ve todas; el usuario, solo las suyas.
export async function listar(usuario) {
  if (usuario.rol === 'administrador') {
    return solicitudesRepo.listarTodas()
  }
  return solicitudesRepo.listarPorUsuario(usuario.id)
}