import * as herramientasService from '../services/herramientas.service.js'

// GET /api/herramientas
export async function listar(req, res) {
  try {
    res.json(await herramientasService.listar())
  } catch (err) {
    manejarError(err, res)
  }
}

// GET /api/herramientas/:id   (req.params.id es lo que va en la URL)
export async function obtenerPorId(req, res) {
  try {
    res.json(await herramientasService.obtenerPorId(req.params.id))
  } catch (err) {
    manejarError(err, res)
  }
}

// Los errores del service traen un "status" (400, 404...). Los demás son fallos inesperados.
function manejarError(err, res) {
  if (err.status) {
    return res.status(err.status).json({ error: err.message })
  }
  console.error('Error en herramientas:', err)
  res.status(500).json({ error: 'Error interno del servidor' })
}