// =====================================================================
// PÁGINA: Tablero principal (proyecto GEMA)
// Ubicación: src/pages/Dashboard.jsx
// Contenido: saludo con el nombre, video con dos fotos,
//            "Qué puedes hacer en GEMA" e información del almacén
// =====================================================================

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import './Dashboard.css'

// ---------------------------------------------------------------------
// DATOS QUE PUEDES EDITAR (sin tocar el resto del código)
// ---------------------------------------------------------------------

// Ruta del video. Empieza con "/" y NO lleva la palabra "public".
// El archivo debe estar en public/gema-intro.mp4
const VIDEO_SRC = '/gema-intro.mp4'

// Lo que se puede hacer en GEMA. Cada elemento es una tarjeta pequeña.
const FUNCIONES = [
  {
    titulo: 'Pedir préstamos',
    texto: 'Solicita una herramienta disponible y elige la fecha en que la devolverás.',
  },
  {
    titulo: 'Solicitar equipos o materiales',
    texto: 'Pide lo que no está en el inventario indicando artículo, cantidad y fecha.',
  },
  {
    titulo: 'Registrar devoluciones',
    texto: 'Devuelve lo prestado para que el stock quede actualizado.',
  },
  {
    titulo: 'Consultar tu actividad',
    texto: 'Revisa tus préstamos y solicitudes en la sección Informes.',
  },
]

// Información práctica del almacén.
const INFO_ALMACEN = [
  { etiqueta: 'Encargado', valor: 'Jose Joaquín González Ríos' },
  { etiqueta: 'Ubicación', valor: 'Almacén principal, Calle 38 C # 74 B - 16 Medellín, Antioquia' },
  { etiqueta: 'Plazo préstamos', valor: '30 días como fecha máxima' },
]

function Dashboard() {
  // -------------------------------------------------------------------
  // 1. MEMORIA: el nombre de quien tiene la sesión abierta
  // -------------------------------------------------------------------
  const [nombre, setNombre] = useState('')

  // -------------------------------------------------------------------
  // 2. CARGAR EL NOMBRE AL ABRIR LA PÁGINA (el [] final = una sola vez)
  // Es el mismo patrón de Préstamos y Solicitudes.
  // -------------------------------------------------------------------
  useEffect(() => {
    async function cargarNombre() {
      // ¿Quién tiene la sesión iniciada?
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Busca su nombre completo en la tabla perfiles
      const { data } = await supabase
        .from('perfiles')
        .select('nombre_completo')
        .eq('id', user.id)
        .single()

      // Para el saludo usamos solo la primera palabra ("Elkin").
      // Si no hay nombre en perfiles, usamos el correo.
      const completo = data?.nombre_completo || user.email
      setNombre(completo.split(' ')[0])
    }

    cargarNombre()
  }, [])

  // -------------------------------------------------------------------
  // 3. LO QUE SE VE EN PANTALLA
  // -------------------------------------------------------------------
  return (
    <>
      {/* ---------- Encabezado con saludo ---------- */}
      <h1 className="pagina-titulo">
        {nombre ? `Hola, ${nombre}` : 'Tablero principal'}
      </h1>
      <p className="pagina-descripcion">
        Bienvenido a GEMA, la plataforma para gestionar equipos, materiales y almacén.
      </p>

      {/* ---------- Video con una foto a cada lado ---------- */}
      <section className="tarjeta tablero-bloque">
        <h2 className="tablero-subtitulo">Topografía en acción</h2>

        {/* Tres celdas del mismo tamaño: foto 1, video (en el medio) y foto 2 */}
        <div className="video-layout">
          <img
            src="/fotos/almacen-1.jpg"
            alt="Estantería del almacén con herramientas"
          />

          <div className="video-contenedor">
            <video
              className="video-animado"
              src={VIDEO_SRC}
              autoPlay
              loop
              muted
              playsInline
              controls
            />
          </div>

          <img
            src="/fotos/almacen-2.png"
            alt="Equipos de topografía en campo"
          />
        </div>
      </section>

      {/* ---------- Qué puedes hacer en GEMA ---------- */}
      <section className="tarjeta tablero-bloque">
        <h2 className="tablero-subtitulo">Qué puedes hacer en GEMA</h2>

        {/* .map recorre la lista FUNCIONES y dibuja una tarjeta por cada una.
            "key" ayuda a React a distinguir cada elemento. */}
        <div className="funciones-grid">
          {FUNCIONES.map((f) => (
            <article key={f.titulo} className="funcion">
              <h3>{f.titulo}</h3>
              <p>{f.texto}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Información del almacén ---------- */}
      <section className="tarjeta tablero-bloque">
        <h2 className="tablero-subtitulo">Información de administrativos en almacén</h2>

        {/* <dl> es una lista de "término: descripción", ideal para datos así */}
        <dl className="info-almacen">
          {INFO_ALMACEN.map((i) => (
            <div key={i.etiqueta} className="info-fila">
              <dt>{i.etiqueta}</dt>
              <dd>{i.valor}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

// Permite que App.jsx importe este componente.
export default Dashboard;