//los componentes de React NO consultan la base de datos
// directamente. Le piden a los repository que lo haga por ellos.
// =====================================================================

// Importamos el cliente de Supabase.
import { supabase } from "../lib/supabaseClient";

// Guarda una solicitud nueva.
// Recibe un objeto con los datos que vienen del formulario.
export async function crearSolicitud(solicitud) {
  // .from("solicitudes")  -> elige la tabla
  // .insert({...})        -> agrega una fila nueva
  //
  // A la izquierda están los nombres de las COLUMNAS de la tabla (snake_case).
  // A la derecha están los datos que llegan del componente (camelCase).
  //
  // No enviamos id, estado, created_at ni user_id: la base de datos
  // los llena sola con sus valores por defecto.
  const { error } = await supabase.from("solicitudes").insert({
    solicitante: solicitud.solicitante,
    tipo_solicitud: solicitud.tipoSolicitud,
    nombre_articulo: solicitud.nombreArticulo,
    cantidad: solicitud.cantidad,
    fecha_requerida: solicitud.fechaRequerida,
  });

  // Supabase no lanza el error por sí solo: lo devuelve.
  // Si hay error, lo lanzamos nosotros para que el "catch"
  // del componente lo atrape y muestre el mensaje.
  if (error) throw error;
}

