import { useCarrito } from '../context/CarritoContext'
import { precioCLP } from '../data/productos'

export default function Carrito() {
  const { items, cambiar, total } = useCarrito()
  return (
    <>
      <h1>Mi carrito</h1>
      {items.length === 0 && <p>Tu carrito está vacío. Añade algo desde Productos.</p>}
      <ul className="list-group mb-3">
        {items.map((i) => (
          <li key={i.codigo} className="list-group-item d-flex gap-3 align-items-center">
            <span className="me-auto">{i.nombre}</span>
            <button className="btn btn-sm btn-outline-secondary" aria-label="Quitar uno" onClick={() => cambiar(i, -1)}>−</button>
            {i.cantidad}
            <button className="btn btn-sm btn-outline-secondary" aria-label="Agregar uno" onClick={() => cambiar(i, 1)}>+</button>
            <strong>{precioCLP(i.precio * i.cantidad)}</strong>
          </li>
        ))}
      </ul>
      <h2>Total: {precioCLP(total)}</h2>
    </>
  )
}
