import { useEffect, useState } from 'react'
import './Herramientas.css'
import HerramientaCard from '../components/HerramientaCard'
import { obtenerHerramientas } from '../repository/herramientasRepository'

function Herramientas() {
  const [herramientas, setHerramientas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    obtenerHerramientas()
      .then((datos) =>
        setHerramientas(
          datos.map((h) => ({
            id: h.id,
            nombre: h.nombre,
            stock: h.cantidad_disponible,
            imagen: h.imagen_url,
          }))
        )
      )
      .catch((e) => console.error('Error cargando herramientas:', e))
      .finally(() => setCargando(false))
  }, [])

  return (
    <>
      <h1 className="pagina-titulo">Herramientas</h1>
      <p className="pagina-descripcion">Equipos e instrumentos disponibles</p>

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div className="cards-grid">
          {herramientas.map((h) => (
            <HerramientaCard key={h.id} herramienta={h} />
          ))}
        </div>
      )}
    </>
  )
}

export default Herramientas;