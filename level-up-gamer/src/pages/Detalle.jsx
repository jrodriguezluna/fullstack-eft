import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useProducto, precioCLP, alFallar } from '../data/productos'
import { useCarrito } from '../context/CarritoContext'

export default function Detalle() {
  const { codigo } = useParams()
  const navigate = useNavigate()
  const { items, cambiar } = useCarrito()
  const { producto: p, cargando } = useProducto(codigo)
  const [cantidad, setCantidad] = useState(1)
  const [agregado, setAgregado] = useState(false)

  if (cargando) return <p>Cargando…</p>
  if (!p) return (
    <>
      <p>Producto no encontrado.</p>
      <Link to="/productos">Volver a productos</Link>
    </>
  )

  const enCarrito = items.find((i) => i.codigo === p.codigo)?.cantidad || 0
  const disponibles = Math.max(p.stock - enCarrito, 0) // lo que aún se puede añadir
  const cant = Math.min(Math.max(cantidad, 1), Math.max(disponibles, 1))

  const agregar = () => {
    cambiar(p, cant)
    setCantidad(1)
    setAgregado(true)
  }
  const comprarAhora = () => {
    if (disponibles > 0) cambiar(p, cant)
    navigate('/carrito')
  }

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/productos">Productos</Link></li>
          <li className="breadcrumb-item">{p.categoria}</li>
          <li className="breadcrumb-item active" aria-current="page">{p.nombre}</li>
        </ol>
      </nav>

      <div className="detalle">
        <div className="row g-4">
          {/* Imagen */}
          <div className="col-lg-5">
            <img src={p.imagen} alt={p.nombre} className="detalle-img" onError={alFallar(p)} />
          </div>

          {/* Información */}
          <div className="col-lg-4">
            <span className="badge text-bg-secondary mb-2">{p.categoria}</span>
            <h1 className="h2">{p.nombre}</h1>
            <p className="detalle-precio">{precioCLP(p.precio)}</p>

            <h2 className="h6 mt-4">Lo que tienes que saber de este producto</h2>
            <p>{p.descripcion}</p>
            <ul className="text-muted small ps-3">
              <li>Código: {p.codigo}</li>
              <li>Categoría: {p.categoria}</li>
            </ul>
          </div>

          {/* Caja de compra */}
          <div className="col-lg-3">
            <div className="caja-compra">
              {p.stock <= 0 ? (
                <p className="stock-agotado fw-bold">Sin stock</p>
              ) : p.stock <= 5 ? (
                <p className="stock-poco fw-bold">¡Últimas {p.stock} unidades!</p>
              ) : (
                <p className="stock-ok fw-bold">Stock disponible</p>
              )}

              {enCarrito > 0 && <p className="small text-muted">Ya tienes {enCarrito} en tu carrito.</p>}

              {disponibles > 0 ? (
                <>
                  <div className="mb-3">
                    <span className="d-block small mb-1">Cantidad</span>
                    <div className="cantidad">
                      <button type="button" aria-label="Menos" onClick={() => setCantidad(cant - 1)} disabled={cant <= 1}>−</button>
                      <span>{cant}</span>
                      <button type="button" aria-label="Más" onClick={() => setCantidad(cant + 1)} disabled={cant >= disponibles}>+</button>
                    </div>
                    <span className="small text-muted ms-2">({disponibles} disponibles)</span>
                  </div>

                  <p className="mb-3">Total: <strong>{precioCLP(p.precio * cant)}</strong></p>

                  <div className="d-grid gap-2">
                    <button className="btn btn-gamer" onClick={agregar}>Añadir al carrito</button>
                    <button className="btn btn-outline-secondary" onClick={comprarAhora}>Comprar ahora</button>
                  </div>
                </>
              ) : (
                <p className="small text-muted m-0">
                  {p.stock > 0 ? 'Ya tienes en tu carrito todo el stock disponible.' : 'Este producto no está disponible por ahora.'}
                </p>
              )}

              {agregado && (
                <div className="alert alert-success py-2 mt-3 mb-0 small" role="status">
                  ✓ Añadido al carrito. <Link to="/carrito">Ver carrito</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}