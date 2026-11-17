import pool from './config/database.js'; //Solo para crear probar la conexión con Supabase

const { rows } = await pool.query(
  'select id, nombre, cantidad_disponible from herramientas order by id'
);
console.table(rows);
await pool.end();

export default pool;