import { useParams } from 'react-router-dom'
import { useProducto, precioCLP } from '../data/productos'
import { useCarrito } from '../context/CarritoContext'

export default function Detalle() {
  const { codigo } = useParams()
  const { cambiar } = useCarrito()
  const { producto: p, cargando } = useProducto(codigo)

  if (cargando) return <p>Cargando…</p>
  if (!p) return <p>Producto no encontrado.</p>
  return (
    <div className="row g-4">
      <div className="col-md-6"><img src={p.imagen} alt={p.nombre} className="img-fluid rounded" /></div>
      <div className="col-md-6">
        <h1>{p.nombre}</h1>
        <p className="fs-3">{precioCLP(p.precio)}</p>
        <p>{p.descripcion}</p>
        <p>Stock disponible: {p.stock}</p>
        <button className="btn btn-gamer" onClick={() => cambiar(p, 1)}>Añadir al carrito</button>
      </div>
    </div>
  )
}
