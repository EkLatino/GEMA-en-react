// Usamos tu repository, con los nombres de función que ya tiene
import * as herramientasRepo from '../repository/herramientas.repository.js'

// Error con código HTTP: el controller lo usará para responder 400, 404, etc.
function errorHttp(status, mensaje) {
  const err = new Error(mensaje)
  err.status = status
  return err
}

// Lista de herramientas activas
export async function listar() {
  return herramientasRepo.obtenerTodas()
}

// Una herramienta por id
export async function obtenerPorId(id) {
  // El id llega como texto desde la URL: debe ser un entero positivo
  if (!/^\d+$/.test(id)) {
    throw errorHttp(400, 'El id de la herramienta no es válido.')
  }

  const herramienta = await herramientasRepo.obtenerPorId(id)
  if (!herramienta) {
    throw errorHttp(404, 'Herramienta no encontrada.')   // 404 = "no existe"
  }
  return herramienta
}
