import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

// Devuelve el rol del usuario logueado: 'administrador', 'usuario' o null mientras carga
export function useRol() {
  const [rol, setRol] = useState(null)

  useEffect(() => {
    async function cargarRol() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data: perfil } = await supabase
        .from('perfiles')
        .select('rol')
        .eq('id', session.user.id)
        .single()

      setRol(perfil?.rol ?? null)
    }
    cargarRol()
  }, [])

  return rol
} 
//Digamos que esta página me indaga el rol