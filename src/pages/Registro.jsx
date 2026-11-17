import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import './Registro.css'
import logo from '../assets/logo-gema.jpg'
import { supabase } from '../lib/supabaseClient'

function Registro() {
  const navigate = useNavigate()

  // Un solo objeto con todos los campos del formulario
  const [datos, setDatos] = useState({
    nombre: '',
    correo: '',
    clave: '',
  })
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)

  // Sirve para todos los campos: usa el "name" del input para saber cuál actualizar
  const handleChange = (e) => {
    setDatos({ ...datos, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!datos.nombre.trim() || !datos.correo.trim() || !datos.clave) {
      setError('Completa todos los campos.')
      return
    }
    if (datos.clave.length < 8) {
      setError('La contraseña debe tener mínimo 8 caracteres.')
      return
    }

    setEnviando(true)
    const { error: errorAuth } = await supabase.auth.signUp({
      email: datos.correo.trim(),
      password: datos.clave,
      options: { data: { nombre_completo: datos.nombre.trim() } },
    })
    setEnviando(false)

    if (errorAuth) {
      setError(errorAuth.message)
      return
    }
    setEnviado(true)
  }

  // Pantalla de confirmación después de enviar
  if (enviado) {
    return (
      <main className="login-pagina">
        <section className="login-hero">
          <div className="login-logo registro-logo">
            <img src={logo} alt="GEMA" />
          </div>

          <h1 className="login-titulo registro-titulo">Solicitud enviada</h1>
          <p className="login-subtitulo">
            Recibimos tu solicitud. Confirma tu correo y espera la aprobación del administrador.
          </p>

          <div className="login-acciones">
            <button
              type="button"
              className="btn btn-blanco"
              onClick={() => navigate('/')}
            >
              Volver a iniciar sesión
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="login-pagina">
      <section className="login-hero">

        <div className="login-logo registro-logo">
          <img src={logo} alt="GEMA - Gestión de Equipos, Materiales y Almacén" />
        </div>

        <h1 className="login-titulo registro-titulo">Solicita tu acceso</h1>
        <p className="login-subtitulo">
          Completa tus datos y el administrador revisará tu solicitud.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-alerta" role="alert">{error}</div>}

          <div className="campo">
            <label htmlFor="nombre">Nombre completo</label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              placeholder="Nombre y apellido"
              value={datos.nombre}
              onChange={handleChange}
            />
          </div>

          <div className="campo">
            <label htmlFor="correo">Correo corporativo</label>
            <input
              id="correo"
              name="correo"
              type="email"
              placeholder="correo@empresa.com"
              value={datos.correo}
              onChange={handleChange}
            />
          </div>

          <div className="campo">
            <label htmlFor="clave">Crear contraseña</label>
            <input
              id="clave"
              name="clave"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={datos.clave}
              onChange={handleChange}
            />
          </div>

          <div className="login-acciones">
            <button type="submit" className="btn btn-blanco" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar solicitud'}
            </button>
          </div>

          <button
            type="button"
            className="registro-volver"
            onClick={() => navigate('/')}
          >
            ← Volver a iniciar sesión
          </button>
        </form>

      </section>
    </main>
  )
}

export default Registro