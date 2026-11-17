import { useNavigate } from 'react-router-dom'
import logo from '../assets/logo-gema.jpg'
import { supabase } from '../lib/supabaseClient'

function Header() {
  const navigate = useNavigate()

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header className="encabezado">
      <img src={logo} alt="Logo GEMA" className="encabezado-logo" />
      <div className="encabezado-texto">
        <strong>GEMA</strong>
        <span>Gestión de Equipos, Materiales y Almacén</span>
      </div>
      <button
        type="button"
        className="btn btn-borde encabezado-salir"
        onClick={cerrarSesion}
      >
        Cerrar sesión
      </button>
    </header>
  )
}

export default Header;