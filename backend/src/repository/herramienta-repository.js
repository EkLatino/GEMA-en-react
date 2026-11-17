import pool from '../config/database.js';

export async function obtenerTodas() {
  const { rows } = await pool.query(
    `select id,
            nombre,
            cantidad_disponible as stock, 
       from herramientas
      where activa = true
      order by id`
  );
  return rows;
}

export async function obtenerPorId(id) {
  const { rows } = await pool.query(
    `select id,
            nombre,
            cantidad_disponible as stock,
            imagen_url as imagen
       from herramientas
      where id = $1 and activa = true`,
    [id]
  );
  return rows[0] || null;
}

//Los alias as stock y as imagen hacen que el JSON salga con los mismos nombres que usa el frontend

//Este repository es la capa que habla con la base de datos: solo contiene consultas SQL

//El $1 con [id] es una consulta parametrizada: pasa el valor por separado para evitar inyección SQL. 
//Nunca se concatena el id directo dentro del texto de la consulta.