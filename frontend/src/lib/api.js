import { supabase } from './supabaseClient'

const API = 'http://localhost:3000/api'

// Llama a tu API de Express mostrando el token de la sesión.
// "ruta" es lo que va después de /api, por ejemplo '/herramientas'.
export async function apiFetch(ruta, opciones = {}) {
  // getSession renueva el token si ya venció
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Debes iniciar sesión.')

  const res = await fetch(`${API}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      ...opciones.headers,
    },
  })

  // Si el servidor rechazó, lanzamos su mensaje para que el catch de la página lo use
  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({}))
    throw new Error(cuerpo.error || 'Error en la solicitud.')
  }

  return res.json()
}
