import { Link } from 'react-router-dom'
import { precioCLP, alFallar } from '../data/productos'
import { useCarrito } from '../context/CarritoContext'

export default function ListaProductos({ productos, columnas = 'col-sm-6 col-lg-3' }) {
  const { cambiar } = useCarrito()
  return (
    <div className="row g-3">
      {productos.map((p) => (
        <div className={columnas} key={p.codigo}>
          <div className="card h-100">
            <Link to={`/productos/${p.codigo}`} tabIndex={-1} aria-hidden="true">
              <img src={p.imagen} alt={p.nombre} className="card-img-top" onError={alFallar(p)} />
            </Link>
            <div className="card-body">
              <h5><Link to={`/productos/${p.codigo}`}>{p.nombre}</Link></h5>
              <p>{precioCLP(p.precio)}</p>
              <button className="btn btn-gamer" onClick={() => cambiar(p, 1)}>Añadir</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}