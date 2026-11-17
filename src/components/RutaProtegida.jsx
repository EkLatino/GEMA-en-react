import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

function RutaProtegida() {
  // 'cargando' | 'ok' | 'sin-sesion' | 'pendiente'
  const [estado, setEstado] = useState('cargando')

  useEffect(() => {
    async function verificar() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return setEstado('sin-sesion')

      const { data: perfil, error } = await supabase
        .from('perfiles')
        .select('autorizado')
        .eq('id', session.user.id)
        .single()

      if (error) console.error('Error leyendo perfil:', error)
      setEstado(perfil?.autorizado ? 'ok' : 'pendiente')
    }

    verificar()

    const { data: listener } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') setEstado('sin-sesion')
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (estado === 'cargando') return <p>Cargando...</p>
  if (estado === 'sin-sesion') return <Navigate to="/" replace />

  if (estado === 'pendiente') {
    return (
      <main className="login-pagina">
        <section className="login-hero">
          <h1 className="login-titulo">Cuenta pendiente</h1>
          <p className="login-subtitulo">
            Tu cuenta aún no ha sido aprobada por el administrador.
          </p>
          <div className="login-acciones">
            <button
              type="button"
              className="btn btn-blanco"
              onClick={() => supabase.auth.signOut()}
            >
              Cerrar sesión
            </button>
          </div>
        </section>
      </main>
    )
  }

  return <Outlet />
}

export default RutaProtegida