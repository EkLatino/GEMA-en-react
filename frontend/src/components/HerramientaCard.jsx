import { Link } from 'react-router-dom'

function HerramientaCard({ herramienta }) {
  const agotada = herramienta.stock === 0

  return (
    <article className="card">
      <div className="card-imagen">
        <img
          src={`/herramientasImg/${herramienta.imagen}`}
          alt={herramienta.nombre}
        />
      </div>

      <div className="card-info">
        <h3 className="card-nombre">{herramienta.nombre}</h3>
        <span className="card-stock">Disponibles: {herramienta.stock}</span>
      </div>

      {agotada ? (
        <button type="button" className="btn btn-blanco" disabled>
          <strong>No disponible</strong>
        </button>
      ) : (
        <Link
          to={`/prestamos?herramienta=${herramienta.id}`}
          className="btn btn-blanco"
        >
          <strong>Solicitar préstamo</strong>
        </Link>
      )}
    </article>
  )
}

export default HerramientaCard;