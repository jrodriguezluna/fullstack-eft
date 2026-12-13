import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi, fechaHora } from '../../api'
import { precioCLP } from '../../data/productos'

const STOCK_BAJO = 5

function Kpi({ etiqueta, valor, detalle }) {
  return (
    <div className="kpi">
      <span className="kpi-etiqueta">{etiqueta}</span>
      <strong className="kpi-valor">{valor}</strong>
      <small className="text-muted">{detalle}</small>
    </div>
  )
}

function Barras({ datos }) {
  const max = Math.max(...datos.map((d) => d.valor), 1)
  return (
    <div className="d-grid gap-2">
      {datos.map((d) => (
        <div key={d.nombre}>
          <div className="d-flex justify-content-between small">
            <span>{d.nombre}</span><strong>{d.texto ?? d.valor}</strong>
          </div>
          <div className="barra"><span style={{ width: `${(d.valor / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  )
}

const contar = (lista, clave) => lista.reduce((acc, x) => ({ ...acc, [clave(x)]: (acc[clave(x)] || 0) + 1 }), {})

export default function AdminResumen() {
  const api = useApi()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api('/api/productos'), api('/api/usuarios'), api('/api/pedidos')])
      .then(([productos, usuarios, pedidos]) => setDatos({ productos, usuarios, pedidos }))
      .catch((e) => setError(e.message))
  }, [api])

  const s = useMemo(() => {
    if (!datos) return null
    const { productos, usuarios, pedidos } = datos
    const stock = (p) => p.stock ?? 0

    const ventas = pedidos.reduce((t, p) => t + p.total, 0)
    const porRol = contar(usuarios, (u) => u.rol)
    const porProveedor = contar(usuarios, (u) => u.proveedor || 'LOCAL')
    const agotados = productos.filter((p) => stock(p) <= 0)
    const bajos = productos.filter((p) => stock(p) > 0 && stock(p) <= STOCK_BAJO)
    const inventario = productos.reduce((t, p) => t + (p.precio ?? 0) * stock(p), 0)

    const categorias = {}
    productos.forEach((p) => {
      const c = p.categoria || 'Sin categoría'
      categorias[c] = categorias[c] || { productos: 0, unidades: 0 }
      categorias[c].productos += 1
      categorias[c].unidades += stock(p)
    })

    const vendidos = {}
    pedidos.forEach((pe) => pe.items.forEach((i) => {
      vendidos[i.codigo] = vendidos[i.codigo] || { codigo: i.codigo, nombre: i.nombre, unidades: 0, ingresos: 0 }
      vendidos[i.codigo].unidades += i.cantidad
      vendidos[i.codigo].ingresos += i.cantidad * i.precioUnit
    }))

    return {
      ventas, porRol, porProveedor, agotados, bajos, inventario, categorias,
      atencion: [...agotados, ...bajos].sort((a, b) => stock(a) - stock(b)).slice(0, 8),
      masVendidos: Object.values(vendidos).sort((a, b) => b.unidades - a.unidades).slice(0, 5),
      ultimos: [...pedidos].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, 6),
    }
  }, [datos])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!s) return <p>Cargando resumen…</p>

  const { productos, usuarios, pedidos } = datos
  const ticket = pedidos.length ? Math.round(s.ventas / pedidos.length) : 0

  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <Kpi etiqueta="Ventas totales" valor={precioCLP(s.ventas)}
            detalle={`${pedidos.length} pedidos · ticket promedio ${precioCLP(ticket)}`} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi etiqueta="Usuarios" valor={usuarios.length}
            detalle={`${s.porRol.CLIENTE || 0} clientes · ${s.porRol.VENDEDOR || 0} vendedores · ${s.porRol.ADMIN || 0} admins`} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi etiqueta="Productos" valor={productos.length} detalle={`Inventario valorizado en ${precioCLP(s.inventario)}`} />
        </div>
        <div className="col-sm-6 col-xl-3">
          <Kpi etiqueta="Alertas de stock" valor={s.agotados.length + s.bajos.length}
            detalle={`${s.agotados.length} agotados · ${s.bajos.length} con stock bajo (≤ ${STOCK_BAJO})`} />
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-6">
          <section className="panel h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 m-0">Productos que requieren atención</h2>
              <Link to="/admin/productos" className="small">Ver productos</Link>
            </div>
            {s.atencion.length === 0 ? <p className="small text-muted m-0">Todo el inventario está en orden. ✅</p> : (
              <table className="table table-sm align-middle m-0">
                <thead><tr><th>Producto</th><th className="text-end">Stock</th></tr></thead>
                <tbody>
                  {s.atencion.map((p) => (
                    <tr key={p.codigo}>
                      <td>{p.nombre} <small className="text-muted">{p.codigo}</small></td>
                      <td className="text-end">
                        <span className={`badge ${(p.stock ?? 0) <= 0 ? 'text-bg-danger' : 'text-bg-warning'}`}>
                          {(p.stock ?? 0) <= 0 ? 'Agotado' : `${p.stock} un.`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <div className="col-lg-6">
          <section className="panel h-100">
            <h2 className="h6 mb-3">Últimos pedidos</h2>
            {s.ultimos.length === 0 ? <p className="small text-muted m-0">Aún no hay pedidos.</p> : (
              <table className="table table-sm align-middle m-0">
                <thead><tr><th>#</th><th>Fecha</th><th className="text-end">Unid.</th><th className="text-end">Total</th></tr></thead>
                <tbody>
                  {s.ultimos.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{fechaHora(p.fecha)}</td>
                      <td className="text-end">{p.items.reduce((t, i) => t + i.cantidad, 0)}</td>
                      <td className="text-end">{precioCLP(p.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <section className="panel h-100">
            <h2 className="h6 mb-3">Más vendidos</h2>
            {s.masVendidos.length === 0 ? <p className="small text-muted m-0">Sin ventas todavía.</p> : (
              <Barras datos={s.masVendidos.map((v) => ({ nombre: v.nombre, valor: v.unidades, texto: `${v.unidades} un. · ${precioCLP(v.ingresos)}` }))} />
            )}
          </section>
        </div>
        <div className="col-lg-4">
          <section className="panel h-100">
            <h2 className="h6 mb-3">Productos por categoría</h2>
            <Barras datos={Object.entries(s.categorias).map(([nombre, c]) => ({ nombre, valor: c.productos, texto: `${c.productos} prod. · ${c.unidades} un.` }))} />
          </section>
        </div>
        <div className="col-lg-4">
          <section className="panel h-100">
            <h2 className="h6 mb-3">Usuarios por tipo de cuenta</h2>
            <Barras datos={Object.entries(s.porProveedor).map(([nombre, valor]) => ({ nombre: nombre === 'GOOGLE' ? 'Google' : 'Correo y contraseña', valor }))} />
          </section>
        </div>
      </div>
    </>
  )
}
