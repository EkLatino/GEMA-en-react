import { supabase } from '../config/supabase.js'   // para verificar el token
import pool from '../config/database.js'           // para leer el perfil (rol y autorizado)

// ===== GUARDIA 1: ¿quién eres y estás autorizado? =====
export async function verificarToken(req, res, next) {

  // 1. Leer la cabecera "Authorization: Bearer <token>"
  const cabecera = req.headers.authorization
  if (!cabecera?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autenticado' })
  }
  const token = cabecera.split(' ')[1]   // nos quedamos solo con el token

  // 2. Preguntarle a Supabase de quién es ese token
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    console.log('Error de Supabase al verificar el token:', error?.message)
    return res.status(401).json({ error: 'Token inválido o vencido' })
  }

  // 3. Buscar su perfil en la tabla "perfiles" con el pool de PostgreSQL.
  //    El "$1" es un marcador: el valor va aparte, y eso evita la inyección SQL.
  const { rows } = await pool.query(
    'select rol, autorizado from perfiles where id = $1',
    [data.user.id]
  )
  const perfil = rows[0]

  if (!perfil || !perfil.autorizado) {
    return res.status(403).json({ error: 'Cuenta no autorizada' })
  }

  // 4. Guardar los datos en req para que las siguientes capas los usen
  req.usuario = { id: data.user.id, correo: data.user.email, rol: perfil.rol }

  next()   // puede pasar
}

// ===== GUARDIA 2: ¿tu rol tiene permiso? =====
// Devuelve un middleware, para poder escribir soloRol('administrador')
export function soloRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tienes permiso' })
    }
    next()   // el rol está permitido
  }
}