// ===== IMPORT: la conexión a Supabase =====
import { supabase } from '../lib/supabaseClient'

// ===== FUNCIÓN: registrar un préstamo =====
// Recibe UN solo objeto con cuatro datos y los separa por nombre usando { }.
// Así, al llamarla en Prestamos.jsx, el orden no importa:
//   crearPrestamo({ herramientaId: 2, cantidad: 1, fechaDevolucion: '2026-12-01', observaciones: '' })
export async function crearPrestamo({ herramientaId, cantidad, fechaDevolucion, observaciones }) {

  // supabase.rpc = "llama a una función que vive dentro de la base de datos"
  // (rpc significa Remote Procedure Call; es distinto de .from(), que consulta una tabla)
  // Aquí solo nos interesa el error, por eso no se extrae "data".
  const { error } = await supabase.rpc('crear_prestamo', {  // 'crear_prestamo' = el nombre EXACTO de la función en Supabase

    // A la izquierda: el nombre del parámetro en la función SQL (empiezan con p_).
    // A la derecha: el valor que viene de React.
    p_herramienta_id: herramientaId,
    p_cantidad: cantidad,
    p_fecha_devolucion: fechaDevolucion,
    p_observaciones: observaciones || null,
    // ↑ "||" significa "o": si observaciones viene vacío (''), se envía null,
    //   que es como la base de datos entiende "no hay observación".
  })

  // Si la función SQL lanzó un error (ej: 'Stock insuficiente'), llega aquí.
  // "throw error" lo manda hacia Prestamos.jsx, donde el catch lo muestra en rojo.
  if (error) throw error;
}