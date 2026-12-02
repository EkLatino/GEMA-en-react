import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

/*
  ¿QUÉ HACE ESTE COMPONENTE?
  Es un "guardia" que se coloca delante de un grupo de páginas.
  Antes de mostrar la página, comprueba tres cosas, en este orden:
    1. ¿Hay una sesión iniciada?
    2. ¿La cuenta está autorizada por el administrador?
    3. ¿El rol del usuario tiene permiso para esta página?
  Si alguna falla, no deja pasar y redirige o muestra un aviso.

  ¿QUÉ ES rolesPermitidos?
  Es una lista opcional de roles que pueden entrar. Se pasa desde App.jsx:
    <RutaProtegida />                                      -> cualquier usuario autorizado
    <RutaProtegida rolesPermitidos={['administrador']} />  -> solo administradores
*/
function RutaProtegida({ rolesPermitidos }) {

  /*
    "estado" guarda en qué punto de la verificación estamos.
    Valores posibles:
      'cargando'    -> todavía estamos consultando a Supabase
      'ok'          -> todo correcto, se muestra la página
      'sin-sesion'  -> no ha iniciado sesión, se manda al login
      'pendiente'   -> tiene sesión pero el administrador no lo ha autorizado
      'sin-permiso' -> está autorizado pero su rol no puede ver esta página
    Empieza en 'cargando' para no mostrar nada hasta tener la respuesta.
  */
  const [estado, setEstado] = useState('cargando')

  /*
    useEffect se ejecuta cuando el componente aparece en pantalla.
    Aquí hacemos la verificación contra Supabase.
  */
  useEffect(() => {

    // Función que hace toda la verificación (es async porque consulta a Supabase)
    async function verificar() {

      // PASO 1: ¿hay sesión? getSession() lee la sesión guardada en el navegador.
      const { data: { session } } = await supabase.auth.getSession()

      // Si no hay sesión, marcamos 'sin-sesion' y salimos de la función.
      // (return setEstado(...) hace las dos cosas en una sola línea)
      if (!session) return setEstado('sin-sesion')

      // PASO 2: buscar el perfil de este usuario en la tabla "perfiles".
      //   .select('autorizado, rol') -> solo traemos las columnas que necesitamos
      //   .eq('id', session.user.id) -> filtramos por el id del usuario logueado
      //   .single()                  -> esperamos exactamente una fila
      const { data: perfil, error } = await supabase
        .from('perfiles')
        .select('autorizado, rol')
        .eq('id', session.user.id)
        .single()

      // Si la consulta falló, lo mostramos en la consola para poder depurar.
      if (error) console.error('Error leyendo perfil:', error)

      // PASO 3: ¿está autorizado?
      // perfil?.autorizado usa "?." para no dar error si perfil es null.
      // Si no está autorizado (o no existe el perfil), queda como 'pendiente'.
      if (!perfil?.autorizado) return setEstado('pendiente')

      // PASO 4: ¿el rol tiene permiso?
      // Solo se revisa si desde App.jsx se pasó una lista de rolesPermitidos.
      // includes() comprueba si el rol del usuario está dentro de esa lista.
      // El "!" invierte el resultado: entra al if si el rol NO está en la lista.
      if (rolesPermitidos && !rolesPermitidos.includes(perfil.rol)) {
        return setEstado('sin-permiso')
      }

      // Si llegó hasta aquí, pasó todas las comprobaciones.
      setEstado('ok')
    }

    // Ejecutamos la verificación apenas se monta el componente.
    verificar()

    /*
      onAuthStateChange "escucha" cambios de sesión en tiempo real.
      Si el usuario cierra sesión (aunque sea desde otra pestaña),
      pasamos a 'sin-sesion' y el componente lo manda al login.
    */
    const { data: listener } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') setEstado('sin-sesion')
    })

    /*
      Función de limpieza: se ejecuta cuando el componente desaparece.
      Deja de escuchar los cambios para evitar fugas de memoria.
    */
    return () => listener.subscription.unsubscribe()

  }, [rolesPermitidos]) // se vuelve a verificar si cambia la lista de roles permitidos

  /*
    A PARTIR DE AQUÍ: decidimos qué mostrar según el "estado".
  */

  // Mientras se consulta a Supabase, mostramos un texto de espera.
  if (estado === 'cargando') return <p>Cargando...</p>

  // Sin sesión: Navigate redirige al login ("/").
  // "replace" evita que el botón "atrás" del navegador vuelva a esta página.
  if (estado === 'sin-sesion') return <Navigate to="/" replace />

  // Sin permiso: lo mandamos al dashboard, que sí puede ver.
  if (estado === 'sin-permiso') return <Navigate to="/dashboard" replace />

  // Cuenta pendiente: en lugar de redirigir, mostramos una pantalla de aviso
  // con el mismo estilo del login, y un botón para cerrar sesión.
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

  /*
    Si el estado es 'ok', mostramos la página protegida.
    <Outlet /> es el "hueco" donde React Router coloca la página hija
    (Dashboard, Reportes, etc.) definida dentro de esta ruta en App.jsx.
  */
  return <Outlet />
}

export default RutaProtegida