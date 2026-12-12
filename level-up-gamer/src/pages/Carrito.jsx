import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { precioCLP, alFallar } from '../data/productos'

export default function Carrito() {
  const { items, cambiar, vaciar, unidades, total } = useCarrito()
  const { usuario } = useAuth()
  const [comprado, setComprado] = useState(false)

  const finalizar = () => {
    vaciar()
    setComprado(true)
  }

  // Compra finalizada
  if (comprado) {
    return (
      <div className="carrito-vacio">
        <div className="carrito-icono">✅</div>
        <div className="me-auto">
          <h1 className="h5 mb-1">¡Gracias por tu compra{usuario ? `, ${usuario.nombre.split(' ')[0]}` : ''}!</h1>
          <p className="m-0 small">Tu pedido fue registrado.</p>
        </div>
        <Link to="/productos">Seguir comprando</Link>
      </div>
    )
  }

  const resumen = (
    <aside className="resumen-compra">
      <h2 className="h6 resumen-titulo">Resumen de compra</h2>

      {items.length === 0 ? (
        <p className="small text-muted m-0">Aquí verás los importes de tu compra una vez que agregues productos.</p>
      ) : (
        <>
          <div className="d-flex justify-content-between mb-2">
            <span>Productos ({unidades})</span>
            <span>{precioCLP(total)}</span>
          </div>
          <div className="d-flex justify-content-between fs-5 fw-bold border-top pt-3 mb-3">
            <span>Total</span>
            <span>{precioCLP(total)}</span>
          </div>

          {usuario ? (
            <>
              {usuario.direccion && (
                <p className="small text-muted">
                  <strong className="text-dark">Enviar a:</strong><br />
                  {usuario.direccion}, {usuario.comuna}, {usuario.region}
                </p>
              )}
              <button className="btn btn-gamer w-100" onClick={finalizar}>Finalizar compra</button>
            </>
          ) : (
            <>
              <div className="alert alert-warning py-2 small" role="status">
                Para completar tu compra necesitas iniciar sesión.
              </div>
              <div className="d-grid gap-2">
                <Link className="btn btn-gamer" to="/login" state={{ desde: '/carrito' }}>Iniciar sesión</Link>
                <Link className="btn btn-outline-secondary" to="/registro" state={{ desde: '/carrito' }}>Crear cuenta</Link>
              </div>
            </>
          )}
        </>
      )}
    </aside>
  )

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        {items.length === 0 ? (
          <div className="carrito-vacio">
            <div className="me-auto">
              <h1 className="h5 mb-1">Tu carrito está vacío</h1>
              <p className="m-0 small">Agrega productos y arma tu setup.</p>
            </div>
            <Link to="/productos">Descubrir productos</Link>
          </div>
        ) : (
          <div className="carrito-lista">
            <h1 className="h5 p-3 m-0 border-bottom">Mi carrito</h1>
            {items.map((i) => (
              <div key={i.codigo} className="carrito-item">
                <Link to={`/productos/${i.codigo}`}>
                  <img src={i.imagen} alt={i.nombre} onError={alFallar(i)} />
                </Link>

                <div className="me-auto">
                  <Link to={`/productos/${i.codigo}`} className="fw-bold text-decoration-none text-dark">{i.nombre}</Link>
                  <div className="small text-muted">{precioCLP(i.precio)} c/u</div>
                  <button className="btn btn-link btn-sm p-0" onClick={() => cambiar(i, -i.cantidad)}>Eliminar</button>
                </div>

                <div className="cantidad">
                  <button aria-label="Quitar uno" onClick={() => cambiar(i, -1)}>−</button>
                  <span>{i.cantidad}</span>
                  <button aria-label="Agregar uno" onClick={() => cambiar(i, 1)} disabled={i.cantidad >= i.stock}>+</button>
                </div>

                <strong className="carrito-subtotal">{precioCLP(i.precio * i.cantidad)}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="col-lg-4">{resumen}</div>
    </div>
  )
}