import * as solicitudesService from '../services/solicitudes.service.js'

// POST /api/solicitudes
export async function crear(req, res) {
  try {
    // req.usuario lo dejó listo verificarToken (id, correo, rol)
    // req.body es lo que mandó el formulario (por express.json() en app.js)
    const solicitud = await solicitudesService.crear(req.usuario, req.body)
    res.status(201).json(solicitud)   // 201 = "creado"
  } catch (err) {
    manejarError(err, res)
  }
}

// GET /api/solicitudes
export async function listar(req, res) {
  try {
    const solicitudes = await solicitudesService.listar(req.usuario)
    res.json(solicitudes)
  } catch (err) {
    manejarError(err, res)
  }
}

// Los errores del service traen un "status" (400...). Los demás son fallos inesperados.
function manejarError(err, res) {
  if (err.status) {
    return res.status(err.status).json({ error: err.message })
  }
  console.error('Error en solicitudes:', err)   // el detalle queda en la terminal
  res.status(500).json({ error: 'Error interno del servidor' })
}