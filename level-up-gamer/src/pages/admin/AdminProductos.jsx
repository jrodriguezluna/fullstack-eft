import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApi } from '../../api'
import { precioCLP, alFallar } from '../../data/productos'
import Modal from './Modal'

const STOCK_BAJO = 5
const vacio = { codigo: '', nombre: '', categoria: '', precio: '', stock: '', descripcion: '' }
const imagenDe = (p) => p.imagen || `/img/${p.codigo}.jpg`

function EstadoStock({ stock }) {
  if (stock <= 0) return <span className="badge text-bg-danger">Agotado</span>
  if (stock <= STOCK_BAJO) return <span className="badge text-bg-warning">Stock bajo</span>
  return <span className="badge text-bg-success">Disponible</span>
}

function FormProducto({ producto, categorias, onCerrar, onGuardado }) {
  const api = useApi()
  const editando = Boolean(producto)
  const [form, setForm] = useState(
    editando
      ? { ...vacio, ...producto, precio: String(producto.precio ?? ''), stock: String(producto.stock ?? ''), descripcion: producto.descripcion ?? '', categoria: producto.categoria ?? '' }
      : vacio
  )
  const [archivo, setArchivo] = useState(null)
  const [vista, setVista] = useState(null)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!archivo) return setVista(null)
    const url = URL.createObjectURL(archivo)
    setVista(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  const cambiar = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: name === 'codigo' ? value.toUpperCase() : value })
  }

  const elegirArchivo = (e) => {
    const f = e.target.files[0]
    if (!f) return setArchivo(null)
    if (!f.type.startsWith('image/')) return setError('El archivo debe ser una imagen (jpg, png o webp).')
    if (f.size > 5 * 1024 * 1024) return setError('La imagen no puede superar los 5 MB.')
    setError('')
    setArchivo(f)
  }

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    const precio = Number(form.precio)
    const stock = Number(form.stock)
    if (!editando && !/^[A-Z0-9]{1,10}$/.test(form.codigo)) return setError('El código debe tener entre 1 y 10 letras o números (ej: JU003).')
    if (!form.nombre.trim()) return setError('Ingresa el nombre del producto.')
    if (!form.categoria.trim()) return setError('Ingresa la categoría.')
    if (!Number.isInteger(precio) || precio < 0) return setError('El precio debe ser un número entero mayor o igual a 0.')
    if (!Number.isInteger(stock) || stock < 0) return setError('El stock debe ser un número entero mayor o igual a 0.')
    if (form.descripcion.length > 1000) return setError('La descripción no puede superar los 1000 caracteres.')

    const datos = {
      codigo: form.codigo,
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim(),
      precio,
      stock,
      descripcion: form.descripcion.trim(),
      imagen: editando ? producto.imagen : null,
    }

    setGuardando(true)
    try {
      let guardado
      if (editando) {
        guardado = await api(`/api/productos/${producto.codigo}`, { method: 'PUT', body: datos })
      } else {
        try {
          guardado = await api('/api/productos', { method: 'POST', body: datos })
        } catch (err) {
          if (err.message.startsWith('Error 409')) throw new Error('Ya existe un producto con ese código.')
          throw err
        }
      }
      let aviso = ''
      if (archivo) {
        try {
          const fd = new FormData()
          fd.append('archivo', archivo)
          guardado = await api(`/api/productos/${guardado.codigo}/imagen`, { method: 'POST', formData: fd })
        } catch (err) {
          aviso = `El producto se guardó, pero la imagen no se pudo subir: ${err.message}`
        }
      }
      onGuardado(guardado, aviso)
    } catch (err) {
      setError(err.message)
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={editando ? `Editar ${producto.nombre}` : 'Nuevo producto'} onClose={onCerrar}
      pie={<>
        <button type="button" className="btn btn-outline-secondary" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="form-producto" className="btn btn-gamer" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
      </>}>
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      <form id="form-producto" onSubmit={guardar} className="row g-3">
        <div className="col-sm-4">
          <label className="form-label" htmlFor="p-codigo">Código</label>
          <input id="p-codigo" name="codigo" className="form-control" value={form.codigo} onChange={cambiar}
            maxLength={10} disabled={editando} required />
        </div>
        <div className="col-sm-8">
          <label className="form-label" htmlFor="p-nombre">Nombre</label>
          <input id="p-nombre" name="nombre" className="form-control" value={form.nombre} onChange={cambiar} required />
        </div>
        <div className="col-sm-4">
          <label className="form-label" htmlFor="p-categoria">Categoría</label>
          <input id="p-categoria" name="categoria" className="form-control" list="lista-categorias"
            value={form.categoria} onChange={cambiar} required />
          <datalist id="lista-categorias">{categorias.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div className="col-sm-4">
          <label className="form-label" htmlFor="p-precio">Precio (CLP)</label>
          <input id="p-precio" name="precio" type="number" min="0" step="1" className="form-control"
            value={form.precio} onChange={cambiar} required />
        </div>
        <div className="col-sm-4">
          <label className="form-label" htmlFor="p-stock">Stock</label>
          <input id="p-stock" name="stock" type="number" min="0" step="1" className="form-control"
            value={form.stock} onChange={cambiar} required />
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="p-descripcion">Descripción</label>
          <textarea id="p-descripcion" name="descripcion" rows={3} maxLength={1000} className="form-control"
            value={form.descripcion} onChange={cambiar} />
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="p-imagen">Imagen {editando && <small className="text-muted">(opcional: reemplaza la actual)</small>}</label>
          <div className="d-flex align-items-center gap-3">
            <img className="miniatura grande" alt="Vista previa"
              src={vista || (editando ? imagenDe(producto) : 'https://placehold.co/96x96/f3f4fb/2b1a5c?text=Sin+imagen')}
              onError={alFallar({ nombre: form.nombre || 'Producto' })} />
            <input id="p-imagen" type="file" accept="image/*" className="form-control" onChange={elegirArchivo} />
          </div>
          <div className="form-text">JPG, PNG o WEBP · máximo 5 MB.</div>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminProductos() {
  const api = useApi()
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [texto, setTexto] = useState('')
  const [categoria, setCategoria] = useState('')
  const [estado, setEstado] = useState('')
  const [orden, setOrden] = useState({ campo: 'codigo', dir: 1 })
  const [formulario, setFormulario] = useState(null) // null | 'nuevo' | producto
  const [aBorrar, setAborrar] = useState(null)
  const [borrando, setBorrando] = useState(false)

  const cargar = useCallback(() => {
    setCargando(true)
    api('/api/productos')
      .then(setProductos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [api])
  useEffect(cargar, [cargar])

  const categorias = useMemo(() => [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort(), [productos])

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase()
    return productos
      .filter((p) =>
        (!t || `${p.codigo} ${p.nombre} ${p.categoria ?? ''}`.toLowerCase().includes(t)) &&
        (!categoria || p.categoria === categoria) &&
        (!estado ||
          (estado === 'agotado' && (p.stock ?? 0) <= 0) ||
          (estado === 'bajo' && (p.stock ?? 0) > 0 && (p.stock ?? 0) <= STOCK_BAJO) ||
          (estado === 'ok' && (p.stock ?? 0) > STOCK_BAJO)))
      .sort((a, b) => {
        const x = a[orden.campo] ?? '', y = b[orden.campo] ?? ''
        return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * orden.dir
      })
  }, [productos, texto, categoria, estado, orden])

  const ordenar = (campo) => setOrden((o) => ({ campo, dir: o.campo === campo ? -o.dir : 1 }))
  const flecha = (campo) => (orden.campo === campo ? (orden.dir === 1 ? ' ▲' : ' ▼') : '')
  const Th = ({ campo, children, className }) => (
    <th className={className}><button type="button" onClick={() => ordenar(campo)}>{children}{flecha(campo)}</button></th>
  )

  const guardado = (p, msg) => {
    setProductos((lista) => (lista.some((x) => x.codigo === p.codigo) ? lista.map((x) => (x.codigo === p.codigo ? p : x)) : [...lista, p]))
    setFormulario(null)
    setAviso(msg || 'Producto guardado correctamente.')
  }

  const eliminar = async () => {
    setBorrando(true)
    try {
      await api(`/api/productos/${aBorrar.codigo}`, { method: 'DELETE' })
      setProductos((lista) => lista.filter((x) => x.codigo !== aBorrar.codigo))
      setAviso(`Se eliminó "${aBorrar.nombre}".`)
      setAborrar(null)
    } catch (e) {
      setError(e.message)
      setAborrar(null)
    } finally {
      setBorrando(false)
    }
  }

  const unidades = visibles.reduce((t, p) => t + (p.stock ?? 0), 0)
  const valor = visibles.reduce((t, p) => t + (p.precio ?? 0) * (p.stock ?? 0), 0)

  return (
    <section className="panel">
      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <div className="flex-grow-1">
          <label className="form-label small mb-1" htmlFor="f-texto">Buscar</label>
          <input id="f-texto" className="form-control" placeholder="Código, nombre o categoría" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="f-cat">Categoría</label>
          <select id="f-cat" className="form-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas</option>
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="f-estado">Stock</label>
          <select id="f-estado" className="form-select" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            <option value="ok">Disponible</option>
            <option value="bajo">Stock bajo (≤ {STOCK_BAJO})</option>
            <option value="agotado">Agotado</option>
          </select>
        </div>
        <button className="btn btn-gamer" onClick={() => { setAviso(''); setFormulario('nuevo') }}>+ Nuevo producto</button>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {aviso && <div className="alert alert-success py-2" role="status">{aviso}</div>}

      {cargando ? <p>Cargando productos…</p> : (
        <div className="table-responsive">
          <table className="table tabla-admin align-middle">
            <thead>
              <tr>
                <th>Imagen</th>
                <Th campo="codigo">Código</Th>
                <Th campo="nombre">Nombre</Th>
                <Th campo="categoria">Categoría</Th>
                <Th campo="precio" className="text-end">Precio</Th>
                <Th campo="stock" className="text-end">Stock</Th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.codigo}>
                  <td><img className="miniatura" src={imagenDe(p)} alt={p.nombre} onError={alFallar(p)} /></td>
                  <td><code>{p.codigo}</code></td>
                  <td>
                    <div className="fw-bold">{p.nombre}</div>
                    {p.descripcion && <small className="text-muted d-block text-truncate" style={{ maxWidth: 260 }}>{p.descripcion}</small>}
                  </td>
                  <td>{p.categoria || '—'}</td>
                  <td className="text-end">{precioCLP(p.precio ?? 0)}</td>
                  <td className="text-end">{p.stock ?? 0}</td>
                  <td><EstadoStock stock={p.stock ?? 0} /></td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => { setAviso(''); setFormulario(p) }}>Editar</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setAborrar(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && <tr><td colSpan={8} className="text-center text-muted py-4">No hay productos con esos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <p className="small text-muted m-0">
        Mostrando {visibles.length} de {productos.length} productos · {unidades} unidades · valor en inventario {precioCLP(valor)}
      </p>

      {formulario && (
        <FormProducto producto={formulario === 'nuevo' ? null : formulario} categorias={categorias}
          onCerrar={() => setFormulario(null)} onGuardado={guardado} />
      )}

      {aBorrar && (
        <Modal titulo="Eliminar producto" ancho="" onClose={() => setAborrar(null)}
          pie={<>
            <button className="btn btn-outline-secondary" onClick={() => setAborrar(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={eliminar} disabled={borrando}>{borrando ? 'Eliminando…' : 'Sí, eliminar'}</button>
          </>}>
          <p className="m-0">¿Seguro que quieres eliminar <strong>{aBorrar.nombre}</strong> ({aBorrar.codigo})? Esta acción no se puede deshacer.</p>
        </Modal>
      )}
    </section>
  )
}
