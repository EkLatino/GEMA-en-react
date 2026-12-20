import { apiFetch } from '../lib/api'

// Mismos nombres y mismo resultado que antes: las páginas no se enteran del cambio.
export async function obtenerHerramientas() {
  return apiFetch('/herramientas')
}

export async function obtenerHerramientaPorId(id) {
  return apiFetch(`/herramientas/${id}`)
}