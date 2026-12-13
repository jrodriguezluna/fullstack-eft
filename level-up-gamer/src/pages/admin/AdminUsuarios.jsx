import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApi, fechaHora } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { precioCLP } from '../../data/productos'
import Modal from './Modal'

const ROLES = ['CLIENTE', 'VENDEDOR', 'ADMIN']
const claseRol = { ADMIN: 'text-bg-danger', VENDEDOR: 'text-bg-info', CLIENTE: 'text-bg-secondary' }
const nombreCompleto = (u) => `${u.nombre} ${u.apellido ?? ''}`.trim()

const Rol = ({ rol }) => <span className={`badge ${claseRol[rol] || 'text-bg-secondary'}`}>{rol}</span>
const Proveedor = ({ p }) => (
  <span className={`badge ${p === 'GOOGLE' ? 'text-bg-primary' : 'text-bg-light border'}`}>{p === 'GOOGLE' ? 'Google' : 'Correo'}</span>
)

function Dato({ etiqueta, valor }) {
  return (
    <div className="col-sm-6">
      <div className="small text-muted">{etiqueta}</div>
      <div>{valor || <span className="text-muted">No registrado</span>}</div>
    </div>
  )
}

function DetalleUsuario({ usuario, esYo, onCerrar, onRolCambiado }) {
  const api = useApi()
  const [pedidos, setPedidos] = useState(null)
  const [errorPedidos, setErrorPedidos] = useState('')
  const [rol, setRol] = useState(usuario.rol)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    api(`/api/pedidos?usuarioId=${usuario.id}`)
      .then(setPedidos)
      .catch((e) => setErrorPedidos(e.message))
  }, [api, usuario.id])

  const guardarRol = async () => {
    setGuardando(true)
    setMensaje(null)
    try {
      const actualizado = await api(`/api/usuarios/${usuario.id}/rol`, { method: 'PATCH', body: { rol } })
      onRolCambiado(actualizado)
      setMensaje({ tipo: 'success', texto: 'Rol actualizado. El usuario debe iniciar sesión de nuevo para que se aplique.' })
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message })
    } finally {
      setGuardando(false)
    }
  }

  const gastado = pedidos?.reduce((t, p) => t + p.total, 0) ?? 0

  return (
    <Modal titulo={nombreCompleto(usuario)} onClose={onCerrar}
      pie={<button className="btn btn-outline-secondary" onClick={onCerrar}>Cerrar</button>}>
      <h3 className="h6">Datos de la cuenta</h3>
      <div className="row g-3 mb-4">
        <Dato etiqueta="ID" valor={usuario.id} />
        <Dato etiqueta="Correo" valor={usuario.email} />
        <Dato etiqueta="Nombre" valor={usuario.nombre} />
        <Dato etiqueta="Apellido" valor={usuario.apellido} />
        <Dato etiqueta="Teléfono" valor={usuario.telefono} />
        <div className="col-sm-6">
          <div className="small text-muted">Tipo de cuenta</div>
          <Proveedor p={usuario.proveedor} />
        </div>
        <Dato etiqueta="Región" valor={usuario.region} />
        <Dato etiqueta="Comuna" valor={usuario.comuna} />
        <div className="col-12"><Dato etiqueta="Dirección de envío" valor={usuario.direccion} /></div>
      </div>

      <h3 className="h6">Rol y permisos</h3>
      {esYo ? (
        <p className="small text-muted">Esta es tu cuenta: no puedes cambiar tu propio rol.</p>
      ) : (
        <div className="d-flex gap-2 align-items-center mb-2">
          <select className="form-select w-auto" value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Rol">
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button className="btn btn-gamer" onClick={guardarRol} disabled={guardando || rol === usuario.rol}>
            {guardando ? 'Guardando…' : 'Guardar rol'}
          </button>
        </div>
      )}
      {mensaje && <div className={`alert alert-${mensaje.tipo} py-2 small`} role="status">{mensaje.texto}</div>}
      <p className="small text-muted">
        <strong>CLIENTE:</strong> compra y edita su perfil · <strong>VENDEDOR:</strong> además consulta todos los pedidos ·{' '}
        <strong>ADMIN:</strong> gestiona productos, usuarios y blogs.
      </p>

      <h3 className="h6 mt-4">Pedidos</h3>
      {errorPedidos && <div className="alert alert-danger py-2 small">{errorPedidos}</div>}
      {!pedidos && !errorPedidos && <p className="small">Cargando pedidos…</p>}
      {pedidos && (pedidos.length === 0 ? <p className="small text-muted">Este usuario aún no tiene pedidos.</p> : (
        <>
          <p className="small">{pedidos.length} pedido(s) · total gastado <strong>{precioCLP(gastado)}</strong></p>
          {pedidos.map((p) => (
            <details key={p.id} className="pedido-detalle">
              <summary>
                <strong>Pedido #{p.id}</strong> · {fechaHora(p.fecha)} · <strong>{precioCLP(p.total)}</strong>
              </summary>
              <table className="table table-sm m-0 mt-2">
                <thead><tr><th>Producto</th><th className="text-end">Cant.</th><th className="text-end">Precio</th><th className="text-end">Subtotal</th></tr></thead>
                <tbody>
                  {p.items.map((i) => (
                    <tr key={i.codigo}>
                      <td>{i.nombre} <small className="text-muted">{i.codigo}</small></td>
                      <td className="text-end">{i.cantidad}</td>
                      <td className="text-end">{precioCLP(i.precioUnit)}</td>
                      <td className="text-end">{precioCLP(i.precioUnit * i.cantidad)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          ))}
        </>
      ))}
    </Modal>
  )
}

export default function AdminUsuarios() {
  const api = useApi()
  const { usuario: yo } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [texto, setTexto] = useState('')
  const [rol, setRol] = useState('')
  const [proveedor, setProveedor] = useState('')
  const [region, setRegion] = useState('')
  const [detalle, setDetalle] = useState(null)
  const [aBorrar, setAborrar] = useState(null)
  const [errorBorrar, setErrorBorrar] = useState('')
  const [borrando, setBorrando] = useState(false)

  const cargar = useCallback(() => {
    setCargando(true)
    api('/api/usuarios')
      .then(setUsuarios)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [api])
  useEffect(cargar, [cargar])

  const regiones = useMemo(() => [...new Set(usuarios.map((u) => u.region).filter(Boolean))].sort(), [usuarios])

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase()
    return usuarios.filter((u) =>
      (!t || `${nombreCompleto(u)} ${u.email} ${u.telefono ?? ''} ${u.comuna ?? ''}`.toLowerCase().includes(t)) &&
      (!rol || u.rol === rol) &&
      (!proveedor || (u.proveedor || 'LOCAL') === proveedor) &&
      (!region || u.region === region))
  }, [usuarios, texto, rol, proveedor, region])

  const rolCambiado = (u) => {
    setUsuarios((lista) => lista.map((x) => (x.id === u.id ? u : x)))
    setDetalle(u)
  }

  const eliminar = async () => {
    setBorrando(true)
    setErrorBorrar('')
    try {
      await api(`/api/usuarios/${aBorrar.id}`, { method: 'DELETE' })
      setUsuarios((lista) => lista.filter((x) => x.id !== aBorrar.id))
      setAviso(`Se eliminó la cuenta de ${nombreCompleto(aBorrar)}.`)
      setAborrar(null)
    } catch (e) {
      setErrorBorrar(e.message)
    } finally {
      setBorrando(false)
    }
  }

  const conteo = (r) => usuarios.filter((u) => u.rol === r).length

  return (
    <section className="panel">
      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <div className="flex-grow-1">
          <label className="form-label small mb-1" htmlFor="u-texto">Buscar</label>
          <input id="u-texto" className="form-control" placeholder="Nombre, correo, teléfono o comuna" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="u-rol">Rol</label>
          <select id="u-rol" className="form-select" value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="">Todos</option>
            {ROLES.map((r) => <option key={r} value={r}>{r} ({conteo(r)})</option>)}
          </select>
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="u-prov">Cuenta</label>
          <select id="u-prov" className="form-select" value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
            <option value="">Todas</option>
            <option value="LOCAL">Correo</option>
            <option value="GOOGLE">Google</option>
          </select>
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="u-region">Región</label>
          <select id="u-region" className="form-select" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Todas</option>
            {regiones.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {aviso && <div className="alert alert-success py-2" role="status">{aviso}</div>}

      {cargando ? <p>Cargando usuarios…</p> : (
        <div className="table-responsive">
          <table className="table tabla-admin align-middle">
            <thead>
              <tr>
                <th>ID</th><th>Usuario</th><th>Teléfono</th><th>Ubicación</th><th>Cuenta</th><th>Rol</th><th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((u) => {
                const esYo = String(u.id) === String(yo?.id)
                return (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>
                      <div className="fw-bold">{nombreCompleto(u)} {esYo && <span className="badge text-bg-warning">tú</span>}</div>
                      <small className="text-muted">{u.email}</small>
                    </td>
                    <td>{u.telefono || <span className="text-muted">—</span>}</td>
                    <td>
                      {u.comuna ? <>{u.comuna}<small className="text-muted d-block">{u.region}</small></> : <span className="text-muted">—</span>}
                    </td>
                    <td><Proveedor p={u.proveedor} /></td>
                    <td><Rol rol={u.rol} /></td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setDetalle(u)}>Ver detalle</button>
                      <button className="btn btn-sm btn-outline-danger" disabled={esYo} title={esYo ? 'No puedes eliminar tu propia cuenta' : ''}
                        onClick={() => { setErrorBorrar(''); setAviso(''); setAborrar(u) }}>Eliminar</button>
                    </td>
                  </tr>
                )
              })}
              {visibles.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-4">No hay usuarios con esos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <p className="small text-muted m-0">
        Mostrando {visibles.length} de {usuarios.length} usuarios · {conteo('CLIENTE')} clientes · {conteo('VENDEDOR')} vendedores · {conteo('ADMIN')} administradores
      </p>

      {detalle && (
        <DetalleUsuario usuario={detalle} esYo={String(detalle.id) === String(yo?.id)}
          onCerrar={() => setDetalle(null)} onRolCambiado={rolCambiado} />
      )}

      {aBorrar && (
        <Modal titulo="Eliminar usuario" ancho="" onClose={() => setAborrar(null)}
          pie={<>
            <button className="btn btn-outline-secondary" onClick={() => setAborrar(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={eliminar} disabled={borrando}>{borrando ? 'Eliminando…' : 'Sí, eliminar'}</button>
          </>}>
          <p>¿Seguro que quieres eliminar la cuenta de <strong>{nombreCompleto(aBorrar)}</strong> ({aBorrar.email})? Esta acción no se puede deshacer.</p>
          <p className="small text-muted m-0">Las cuentas con pedidos asociados no se pueden eliminar.</p>
          {errorBorrar && <div className="alert alert-danger py-2 small mt-3 mb-0" role="alert">{errorBorrar}</div>}
        </Modal>
      )}
    </section>
  )
}
