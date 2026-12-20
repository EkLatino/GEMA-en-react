import pool from '../config/database.js'

// Postgres devuelve los bigint (como "id") como texto; el frontend espera número.
function aNumero(fila) {
  return { ...fila, id: Number(fila.id) }
}

export async function obtenerTodas() {
  const { rows } = await pool.query(
    `select * from herramientas
      where activa = true
      order by id`
  )
  return rows.map(aNumero)
}

export async function obtenerPorId(id) {
  const { rows } = await pool.query(
    `select * from herramientas
      where id = $1 and activa = true`,
    [id]
  )
  return rows[0] ? aNumero(rows[0]) : null
}