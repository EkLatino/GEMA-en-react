// ===== 1. IMPORTS: las herramientas que necesita este archivo =====
import { useEffect, useState } from 'react'            // useState = memoria; useEffect = "haz esto al abrir la página"
import { useNavigate, useSearchParams } from 'react-router-dom' // navigate = cambiar de página; SearchParams = leer lo que va después del "?" en la dirección
import { supabase } from '../lib/supabaseClient'        // la conexión a Supabase
import { obtenerHerramientas } from '../repository/herramientasRepository' // trae la lista de herramientas
import { crearPrestamo } from '../repository/prestamosRepository'         // registra el préstamo en la base de datos
import './Prestamos.css' //Conexión a su hoja de estilos

function Prestamos() {
  // ===== 2. HERRAMIENTAS DE REACT ROUTER =====
  const navigate = useNavigate()          // función para ir a otra página, ej: navigate('/herramientas')
  const [params] = useSearchParams()      // lee parámetros de la dirección, ej: /prestamos?herramienta=2
  const hoy = new Date().toISOString().split('T')[0] // fecha de hoy en formato "2026-11-23" (sirve para bloquear fechas pasadas)

  // ===== 3. useState: LA MEMORIA DEL FORMULARIO =====
  // Patrón: const [valor, funciónParaCambiarlo] = useState(valorInicial)
  const [solicitante, setSolicitante] = useState('')   // nombre de quien pide (se llena solo)
  const [herramientas, setHerramientas] = useState([]) // lista de herramientas traída de Supabase
  const [herramientaId, setHerramientaId] = useState(params.get('herramienta') || '')
  // ↑ empieza con el id que venga en la dirección (?herramienta=2). Si no viene, queda vacío ''
  const [cantidad, setCantidad] = useState(1)          // unidades a pedir, empieza en 1
  const [fechaDevolucion, setFechaDevolucion] = useState('') // fecha elegida por el usuario
  const [observaciones, setObservaciones] = useState('')     // comentario opcional
  const [error, setError] = useState('')               // mensaje rojo si algo sale mal
  const [enviando, setEnviando] = useState(false)      // true mientras se guarda (evita doble clic)

  // ===== 4. useEffect: SE EJECUTA UNA VEZ AL ABRIR LA PÁGINA (por el [] del final) =====
  useEffect(() => {
    // Pide las herramientas a Supabase y las guarda en la memoria
    obtenerHerramientas()
      .then(setHerramientas)  // si sale bien: guarda la lista
      .catch(() => setError('No se pudieron cargar las herramientas')) // si falla: muestra error

    // Función para buscar el nombre de quien tiene la sesión iniciada
    async function cargarNombre() {
      const { data: { user } } = await supabase.auth.getUser() // ¿quién está logueado?
      if (!user) return                                         // si nadie, no hace nada
      const { data } = await supabase
        .from('perfiles')                  // busca en la tabla perfiles
        .select('nombre_completo')         // solo la columna del nombre
        .eq('id', user.id)                 // la fila cuyo id sea el del usuario
        .single()                          // esperamos una sola fila
      setSolicitante(data?.nombre_completo || user.email) // usa el nombre; si no hay, usa el correo
    }
    cargarNombre() // la ejecuta
  }, [])

  // ===== 5. VALORES CALCULADOS (no son useState, se recalculan en cada dibujo) =====
  // Busca, entre todas las herramientas, la que el usuario eligió
  const seleccionada = herramientas.find((h) => String(h.id) === String(herramientaId))
  // Máximo que se puede pedir = stock de esa herramienta. Si no hay ninguna elegida, 1.
  const maximo = seleccionada?.cantidad_disponible ?? 1

  // ===== 6. FUNCIÓN QUE SE EJECUTA AL PULSAR "Enviar solicitud" =====
  const enviar = async () => {
    setError('') // limpia errores anteriores

    // Validaciones: si algo está mal, muestra el error y se detiene (return)
    if (!seleccionada) return setError('Selecciona una herramienta')
    if (Number(cantidad) < 1 || Number(cantidad) > maximo)
      return setError(`La cantidad debe estar entre 1 y ${maximo}`)
    if (!fechaDevolucion) return setError('Elige la fecha de devolución')

    setEnviando(true) // bloquea el botón mientras guarda
    try {
      // Llama a la función de Supabase que registra el préstamo y baja el stock
      await crearPrestamo({
        herramientaId: Number(herramientaId), // Number() convierte el texto a número
        cantidad: Number(cantidad),
        fechaDevolucion,
        observaciones,
      })
      navigate('/herramientas') // si todo salió bien, vuelve a Herramientas
    } catch (err) {
      setError(err.message)     // si Supabase rechazó (ej: "Stock insuficiente"), lo muestra
    } finally {
      setEnviando(false)        // pase lo que pase, libera el botón
    }
  }

  // ===== 7. return: LO QUE SE DIBUJA EN PANTALLA =====
  return (
    <>
      <h1 className="pagina-titulo">Solicitud de Préstamos</h1>
      <p className="pagina-descripcion">
        Registra la información completa en los campos del formulario.
      </p>

      <div className="tarjeta form-grid">

        {/* Nombre: readOnly = se ve pero no se puede editar */}
        <div className="campo">
          <label htmlFor="solicitante">Nombre del solicitante</label>
          <input id="solicitante" type="text" value={solicitante} readOnly />
        </div>

        {/* Lista desplegable de herramientas */}
        <div className="campo">
          <label htmlFor="herramienta">Herramienta</label>
          <select
            id="herramienta"
            value={herramientaId}  // muestra la opción cuyo value coincida con la memoria
            onChange={(e) => { setHerramientaId(e.target.value); setCantidad(1); setError('') }}
            // onChange: cuando el usuario elige otra, guarda el id nuevo, reinicia la cantidad a 1 y borra el error
          >
            <option value="">Selecciona una herramienta</option>
            {/* .map recorre la lista y crea una <option> por cada herramienta */}
            {herramientas.map((h) => (
              <option key={h.id} value={h.id} disabled={h.cantidad_disponible === 0}>
                {/* disabled: si no hay stock, la opción no se puede elegir */}
                {h.nombre} (disponibles: {h.cantidad_disponible})
              </option>
            ))}
          </select>
        </div>

        {/* Cantidad: no deja pasar del stock gracias a max={maximo} */}
        <div className="campo">
          <label htmlFor="cantidad">Cantidad</label>
          <input
            id="cantidad"
            type="number"
            min="1"
            max={maximo}
            value={cantidad}
            onChange={(e) => { setCantidad(e.target.value); setError('') }}
            // e.target.value = lo que el usuario acaba de escribir
          />
        </div>

        {/* Fecha: min={hoy} bloquea fechas anteriores a hoy */}
        <div className="campo">
          <label htmlFor="fechaDevolucion">Fecha de devolución</label>
          <input
            id="fechaDevolucion"
            type="date"
            min={hoy}
            value={fechaDevolucion}
            onChange={(e) => { setFechaDevolucion(e.target.value); setError('') }}
            onClick={(e) => e.target.showPicker()} // abre el calendario al hacer clic en cualquier parte del campo
          />
        </div>

        {/* Observaciones: texto libre, opcional */}
        <div className="campo">
          <label htmlFor="observaciones">Observaciones (opcional)</label>
          <textarea
            id="observaciones"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
          />
        </div>

        {/* Muestra el error solo si existe (&& significa "si hay error, entonces dibuja esto") */}
        {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

        {/* Botón: llama a enviar; se desactiva mientras se guarda y cambia su texto */}
        <div>
          <button type="button" className="btn-enviar" onClick={enviar} disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar solicitud'}
          </button>
        </div>
      </div>
    </>
  )
}

export default Prestamos; // permite que App.jsx importe este componente