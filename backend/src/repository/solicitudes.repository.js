import pool from '../config/database.js'   // la conexión a PostgreSQL que ya tienes

// Esta capa SOLO habla con la base de datos. No valida ni decide nada.

// ===== Guardar una solicitud nueva =====
// Los $1, $2... son marcadores: los valores van aparte, en el arreglo de abajo.
// Así nadie puede colar SQL malicioso en un texto (inyección SQL).
// No enviamos id, estado ni created_at: la base los llena sola.
export async function crear({ solicitante, tipoSolicitud, nombreArticulo, cantidad, fechaRequerida, userId }) {
  const { rows } = await pool.query(
    `insert into solicitudes
       (solicitante, tipo_solicitud, nombre_articulo, cantidad, fecha_requerida, user_id)
     values ($1, $2, $3, $4, $5, $6)
     returning *`,
    [solicitante, tipoSolicitud, nombreArticulo, cantidad, fechaRequerida, userId]
  )
  return rows[0]   // "returning *" devuelve la fila recién creada
}

// ===== Solicitudes de UN usuario (para el rol usuario) =====
// El pool no pasa por RLS, así que el filtro por usuario lo ponemos nosotros.
export async function listarPorUsuario(userId) {
  const { rows } = await pool.query(
    'select * from solicitudes where user_id = $1 order by created_at desc',
    [userId]
  )
  return rows
}

// ===== Todas las solicitudes (para el administrador) =====
export async function listarTodas() {
  const { rows } = await pool.query(
    'select * from solicitudes order by created_at desc'
  )
  return rows // Retorna filas de la consulta de la database
}