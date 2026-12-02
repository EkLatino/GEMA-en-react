import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import logo from '../assets/logo-gema.jpg'
import { supabase } from '../lib/supabaseClient'

function Login() {
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('') // usuario y clave guardan lo que se escribe.
  const [error, setError] = useState('') // error guarda el mensaje cuando los datos no coinciden.
  const [verClave, setVerClave] = useState(false) // controla si la contraseña se ve o no
  const [enviando, setEnviando] = useState(false) // evita enviar dos veces mientras se verifica

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!usuario.trim() || !clave) {
      setError('Escribe tu correo y tu contraseña.')
      return
    }

    setEnviando(true)

    const { data, error: errorAuth } = await supabase.auth.signInWithPassword({
      email: usuario.trim(),
      password: clave,
    })

    if (errorAuth) {
      setEnviando(false)
      setError(
        errorAuth.message === 'Email not confirmed'
          ? 'Confirma tu correo antes de iniciar sesión.'
          : 'Correo o contraseña incorrectos.'
      )
      return
    }

    // Leer el perfil del usuario que acaba de entrar
    const { data: perfil, error: errorPerfil } = await supabase
      .from('perfiles')
      .select('rol, autorizado')
      .eq('id', data.user.id)
      .single()

    setEnviando(false)

    if (errorPerfil || !perfil) {
      await supabase.auth.signOut()
      setError('No se encontró tu perfil. Contacta al administrador.')
      return
    }

    if (!perfil.autorizado) {
      await supabase.auth.signOut()
      setError('Tu cuenta aún no ha sido autorizada.')
      return
    }

    // Por ahora ambos van a /dashboard; luego separamos
    navigate('/dashboard')
  }

  return (
    <main className="login-pagina">
      <section className="login-hero">

        <div className="login-logo">
          <img src={logo} alt="GEMA - Gestión de Equipos, Materiales y Almacén" />
        </div>

        <h1 className="login-titulo">Soluciones efectivas para tus proyectos</h1>
        <p className="login-subtitulo">
          Gestiona herramientas, equipos y solicitudes desde un solo lugar.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-alerta" role="alert">{error}</div>}

          <div className="campo">
            <label htmlFor="usuario">Usuario</label>
            <input
              id="usuario"
              type="email"
              placeholder="correo@empresa.com"
              value={usuario}
              onChange={(e) => { setUsuario(e.target.value); setError('') }}
            />
          </div>

          <div className="campo">
            <label htmlFor="clave">Contraseña</label>

            <div className="campo-clave">
              <input
                id="clave"
                type={verClave ? 'text' : 'password'}
                placeholder="contraseña"
                value={clave}
                onChange={(e) => { setClave(e.target.value); setError('') }}
              />

              <button
                type="button"
                className="btn-ojo"
                onClick={() => setVerClave((prev) => !prev)}
                aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {verClave ? (
                  /* Ojo tachado */
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  /* Ojo abierto */
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="login-acciones">
            <button type="submit" className="btn btn-blanco" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
            <button
              type="button"
              className="btn btn-borde"
              onClick={() => navigate('/registro')}
            >
              Solicitar acceso
            </button>
          </div>
        </form>

        <div className="login-contacto">
          <p className="contacto-titulo">¿Necesitas ayuda?</p>
          <ul className="contacto-lista">
            <li>
              <span>Correo:</span>
              <a href="mailto:almacenyequipos@gema.com">almacenyequipos@gema.com</a>
            </li>
            <li>
              <span>Teléfono:</span>
              <a href="tel:+576041234567">(604) 123 4567</a>
            </li>
            <li>
              <span>Horario:</span>
              Lunes a viernes, 8:00 a.m. - 5:00 p.m.
            </li>
          </ul>
        </div>
      </section>
    </main>
  )
}

export default Login;