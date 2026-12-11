
// ===== 1. IMPORTS: las herramientas que necesita este archivo =====
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import './Devoluciones.css'

function Devoluciones() {

  // ===== 2. HERRAMIENTAS DE REACT ROUTER =====
  const navigate = useNavigate()

  const hoy = new Date().toLocaleDateString('en-CA')

  // ===== 3. useState: LA MEMORIA DEL FORMULARIO =====

  const [solicitante, setSolicitante] = useState('')
  const [herramientas, setHerramientas] = useState([])
  const [prestamos, setPrestamos] = useState([])

  const [herramientaId, setHerramientaId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [fechaDevolucion, setFechaDevolucion] = useState(hoy)
  const [observaciones, setObservaciones] = useState('')

  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // ===== 4. useEffect: CARGAR LA INFORMACIÓN DE SUPABASE =====

  useEffect(() => {

    async function cargarDatos() {

      try {

        // Obtener el usuario que inició sesión
        const { data: { user }, error: errorUsuario } =
          await supabase.auth.getUser()

        if (errorUsuario) throw errorUsuario

        if (!user) {
          throw new Error('No hay una sesión iniciada')
        }

        // Buscar el nombre del solicitante
        const { data: perfil, error: errorPerfil } = await supabase
          .from('perfiles')
          .select('nombre_completo')
          .eq('id', user.id)
          .single()

        if (errorPerfil) throw errorPerfil

        setSolicitante(perfil.nombre_completo || user.email)

        // Consultar las herramientas del inventario
        const { data: listaHerramientas, error: errorHerramientas } =
          await supabase
            .from('herramientas')
            .select('*')
            .eq('activa', true)
            .order('nombre')

        if (errorHerramientas) throw errorHerramientas

        setHerramientas(listaHerramientas || [])

        // Consultar los préstamos del usuario
        const { data: listaPrestamos, error: errorPrestamos } =
          await supabase
            .from('prestamos')
            .select('id, herramienta_id, cantidad, cantidad_devuelta, estado')
            .eq('usuario_id', user.id)

        if (errorPrestamos) throw errorPrestamos

        // Guardar únicamente los préstamos que tienen unidades pendientes
        const pendientes = (listaPrestamos || []).filter((p) => {
          const falta = Number(p.cantidad) -
            Number(p.cantidad_devuelta || 0)

          return falta > 0 && p.estado !== 'Devuelto'
        })

        setPrestamos(pendientes)

      } catch (err) {

        setError(err.message)

      }

    }

    cargarDatos()

  }, [])

  // ===== 5. VALORES CALCULADOS =====

  // Buscar la herramienta seleccionada
  const seleccionada = herramientas.find(
    (h) => String(h.id) === String(herramientaId)
  )

  // Buscar los préstamos pendientes de esa herramienta
  const prestamosSeleccionados = prestamos.filter(
    (p) => String(p.herramienta_id) === String(herramientaId)
  )

  // Calcular el total de unidades pendientes por devolver
  const maximo = prestamosSeleccionados.reduce(
    (total, p) => total +
      Number(p.cantidad) -
      Number(p.cantidad_devuelta || 0),
    0
  )

  // ===== 6. FUNCIÓN PARA REGISTRAR LA DEVOLUCIÓN =====

  const enviar = async () => {

    setError('')

    if (!seleccionada) {
      return setError('Selecciona una herramienta')
    }

    if (
      !Number.isInteger(Number(cantidad)) ||
      Number(cantidad) < 1 ||
      Number(cantidad) > maximo
    ) {
      return setError(`La cantidad debe estar entre 1 y ${maximo}`)
    }

    if (!fechaDevolucion) {
      return setError('Selecciona la fecha de recepción')
    }

    setEnviando(true)

    try {

      // Cantidad que falta por registrar
      let cantidadRestante = Number(cantidad)

      // Actualizar los préstamos de esa herramienta
      for (const prestamo of prestamosSeleccionados) {

        if (cantidadRestante === 0) break

        const pendiente =
          Number(prestamo.cantidad) -
          Number(prestamo.cantidad_devuelta || 0)

        // Unidades que se devolverán de este préstamo
        const devolver = Math.min(pendiente, cantidadRestante)

        const nuevaCantidad =
          Number(prestamo.cantidad_devuelta || 0) + devolver

        // Comprobar si ya se devolvió todo
        const nuevoEstado =
          nuevaCantidad === Number(prestamo.cantidad)
            ? 'Devuelto'
            : 'Pendiente'

        const { error: errorActualizar } = await supabase
          .from('prestamos')
          .update({
            cantidad_devuelta: nuevaCantidad,
            estado: nuevoEstado
          })
          .eq('id', prestamo.id)

        if (errorActualizar) throw errorActualizar

        cantidadRestante -= devolver

      }

      // Consultar el inventario actual
      const { data: herramientaActual, error: errorConsulta } =
        await supabase
          .from('herramientas')
          .select('cantidad_disponible')
          .eq('id', herramientaId)
          .single()

      if (errorConsulta) throw errorConsulta

      // Sumar las unidades que regresan al inventario
      const nuevoStock =
        Number(herramientaActual.cantidad_disponible) +
        Number(cantidad)

      const { error: errorStock } = await supabase
        .from('herramientas')
        .update({
          cantidad_disponible: nuevoStock
        })
        .eq('id', herramientaId)

      if (errorStock) throw errorStock

      // Regresar a la página de herramientas
      navigate('/herramientas')

    } catch (err) {

      setError(err.message)

    } finally {

      setEnviando(false)

    }

  }

  // ===== 7. RETURN: LO QUE SE DIBUJA EN PANTALLA =====

  return (
    <>
      <h1 className="pagina-titulo">
        Registro de Devoluciones
      </h1>

      <p className="pagina-descripcion">
        Registra las herramientas que regresan al inventario.
      </p>

      <div className="tarjeta form-grid">

        {/* Nombre del usuario que tiene la sesión iniciada */}
        <div className="campo">
          <label htmlFor="solicitante">
            Nombre del solicitante
          </label>

          <input
            id="solicitante"
            type="text"
            value={solicitante}
            readOnly
          />
        </div>

        {/* Seleccionar herramienta que se va a devolver */}
        <div className="campo">
          <label htmlFor="herramienta">
            Herramienta
          </label>

          <select
            id="herramienta"
            value={herramientaId}
            onChange={(e) => {
              setHerramientaId(e.target.value)
              setCantidad(1)
              setError('')
            }}
          >
            <option value="">
              Selecciona una herramienta
            </option>

            {herramientas.map((h) => {

              const tienePrestamo = prestamos.some(
                (p) => String(p.herramienta_id) === String(h.id)
              )

              return tienePrestamo ? (
                <option key={h.id} value={h.id}>
                  {h.nombre}
                </option>
              ) : null

            })}

          </select>
        </div>

        {/* Cantidad que todavía debe devolver */}
        <div className="campo">
          <label htmlFor="pendiente">
            Cantidad pendiente por devolver
          </label>

          <input
            id="pendiente"
            type="number"
            value={maximo}
            readOnly
          />
        </div>

        {/* Cantidad que está devolviendo */}
        <div className="campo">
          <label htmlFor="cantidad">
            Cantidad a devolver
          </label>

          <input
            id="cantidad"
            type="number"
            min="1"
            max={maximo}
            value={cantidad}
            onChange={(e) => {
              setCantidad(e.target.value)
              setError('')
            }}
          />
        </div>

        {/* Fecha de recepción */}
        <div className="campo">
          <label htmlFor="fechaDevolucion">
            Fecha de recepción
          </label>

          <input
            id="fechaDevolucion"
            type="date"
            max={hoy}
            value={fechaDevolucion}
            onChange={(e) => {
              setFechaDevolucion(e.target.value)
              setError('')
            }}
          />
        </div>

        {/* Observaciones */}
        <div className="campo">
          <label htmlFor="observaciones">
            Observaciones (opcional)
          </label>

          <textarea
            id="observaciones"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Describe el estado de la herramienta..."
          />
        </div>

        {/* Mostrar errores */}
        {error && (
          <p style={{ color: '#ff6b6b' }}>
            {error}
          </p>
        )}

        {/* Botón para registrar la devolución */}
        <div>
          <button
            type="button"
            className="btn-enviar"
            onClick={enviar}
            disabled={enviando}
          >
            {enviando ? 'Registrando...' : 'Registrar devolución'}
          </button>
        </div>

      </div>
    </>
  )
}

export default Devoluciones;
