import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const opciones = [
  { ruta: '/dashboard', texto: 'Tablero principal' },
  { ruta: '/herramientas', texto: 'Herramientas' },
  { ruta: '/prestamos', texto: 'Préstamos' },
  { ruta: '/devoluciones', texto: 'Devoluciones' },
  { ruta: '/solicitudes', texto: 'Solicitudes' },
  { ruta: '/reportes', texto: 'Reportes' },
]

function Sidebar() {
  const navigate = useNavigate()

  const cerrarSesion = async () => {
    console.log('1. clic en cerrar sesión')
    const { error } = await supabase.auth.signOut()
    console.log('2. signOut terminó, error:', error)
    sessionStorage.removeItem('sesion')
    navigate('/')
  }

  return (
    <aside className="menu-lateral">
      <h2>OPCIONES</h2>
      <nav>
        {opciones.map((op) => (
          <NavLink key={op.ruta} to={op.ruta}>
            {op.texto}
          </NavLink>
        ))}
        <button className="btn-cerrar" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </nav>
    </aside>
  )
}

export default Sidebar;