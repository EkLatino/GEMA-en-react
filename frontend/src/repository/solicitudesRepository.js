//los componentes de React NO consultan la base de datos
// directamente. Le piden a los repository que lo haga por ellos.
// =====================================================================

// Importamos el cliente de Supabase.
import { supabase } from "../lib/supabaseClient";

// Dirección de tu API de Express
const API = "http://localhost:3000/api";

// Guarda una solicitud nueva, ahora pasando por Express.
export async function crearSolicitud(solicitud) {
  // 1. Sacar el token de la sesión (getSession lo renueva si hace falta).
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Debes iniciar sesión.");

  // 2. Llamar a la API mostrando el token, igual que hicimos en la consola.
  //    Ya no enviamos "solicitante": el servidor lo toma del perfil.
  const res = await fetch(`${API}/solicitudes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      tipoSolicitud: solicitud.tipoSolicitud,
      nombreArticulo: solicitud.nombreArticulo,
      cantidad: solicitud.cantidad,
      fechaRequerida: solicitud.fechaRequerida,
    }),
  });

  // 3. Si el servidor rechazó, lanzar su mensaje para que el catch de la página lo atrape.
  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({}));
    throw new Error(cuerpo.error || "No se pudo guardar la solicitud.");
  }

  return res.json();
}
