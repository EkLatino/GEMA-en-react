// ===== IMPORT: la conexión a Supabase =====
import { supabase } from '../lib/supabaseClient'

// ===== FUNCIÓN 1: traer TODAS las herramientas activas =====
// "export" = otros archivos pueden importarla (Herramientas.jsx y Prestamos.jsx lo hacen)
// "async"  = la función espera respuestas de internet, así que puede usar "await"
export async function obtenerHerramientas() {

  // Se hace la consulta y el resultado llega en un objeto con dos partes:
  //   data  = las filas encontradas (si todo salió bien)
  //   error = el problema (si algo falló; si no, es null)
  const { data, error } = await supabase   // await = "espera la respuesta antes de seguir"
    .from('herramientas')   // en qué tabla buscar
    .select('*')            // qué columnas traer: * significa todas
    .eq('activa', true)     // filtro: solo las filas donde activa sea true
    .order('id')            // ordenarlas por id, de menor a mayor

  if (error) throw error    // si hubo problema, lanza el error hacia quien llamó la función
  return data               // si no, entrega la lista de herramientas
}

// ===== FUNCIÓN 2: traer UNA herramienta por su id =====
// Recibe el id como parámetro, ej: obtenerHerramientaPorId(2)
export async function obtenerHerramientaPorId(id) {
  const { data, error } = await supabase
    .from('herramientas')
    .select('*')
    .eq('id', id)           // filtro: solo la fila cuyo id sea el recibido
    .single()               // esperamos una sola fila, así data es UN objeto y no una lista

  if (error) throw error
  return data
}