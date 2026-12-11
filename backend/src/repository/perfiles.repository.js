import pool from '../config/database.js'

// Devuelve el nombre completo del usuario, o null si no existe
export async function obtenerNombre(userId) {
  const { rows } = await pool.query(
    'select nombre_completo from perfiles where id = $1',
    [userId]
  )
  return rows[0]?.nombre_completo ?? null
}