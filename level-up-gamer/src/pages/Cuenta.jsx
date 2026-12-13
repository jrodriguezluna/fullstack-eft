import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApi, fechaHora } from '../api'
import { regiones } from '../data/regiones'
import { precioCLP } from '../data/productos'

const soloTelefono = (t) => (t || '').replace(/^\+56/, '').replace(/\D/g, '').slice(0, 9)
const datosDe = (u) => ({
  nombre: u.nombre || '',
  apellido: u.apellido || '',
  email: u.email || '',
  telefono: soloTelefono(u.telefono),
  region: u.region || '',
  comuna: u.comuna || '',
  direccion: u.direccion || '',
})

function DatosPersonales({ usuario }) {
  const api = useApi()
  const { actualizarUsuario } = useAuth()
  const inicial = datosDe(usuario)
  const [form, setForm] = useState(inicial)
  const [mensaje, setMensaje] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const esGoogle = usuario.proveedor === 'GOOGLE'
  const cambiado = JSON.stringify(form) !== JSON.stringify(inicial)

  const cambiar = (e) => {
    const { name, value } = e.target
    setMensaje(null)
    if (name === 'region') return setForm({ ...form, region: value, comuna: '' })
    if (name === 'telefono') return setForm({ ...form, telefono: value.replace(/\D/g, '').slice(0, 9) })
    setForm({ ...form, [name]: value })
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!/^9\d{8}$/.test(form.telefono)) return setMensaje({ tipo: 'danger', texto: 'El teléfono debe tener 9 dígitos y empezar con 9.' })
    setGuardando(true)
    try {
      const u = await api(`/api/usuarios/${usuario.id}`, {
        method: 'PUT',
        body: {
          nombre: form.nombre.trim(),
          apellido: form.apellido.trim() || null,
          email: form.email.trim(),
          telefono: '+56' + form.telefono,
          region: form.region,
          comuna: form.comuna,
          direccion: form.direccion.trim(),
        },
      })
      actualizarUsuario(u)
      setMensaje({ tipo: 'success', texto: 'Tus datos se guardaron correctamente.' })
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setGuardando(false)
    }
  }

  const comunas = form.region ? [...(regiones[form.region] || [])].sort((a, b) => a.localeCompare(b, 'es')) : []

  return (
    <form onSubmit={guardar} className="row g-3">
      {!usuario.direccion && (
        <div className="col-12"><div className="alert alert-warning py-2 small m-0">
          Completa tu teléfono y dirección para poder recibir tus pedidos.
        </div></div>
      )}
      <div className="col-sm-6">
        <label className="form-label" htmlFor="c-nombre">Nombre</label>
        <input id="c-nombre" name="nombre" className="form-control" value={form.nombre} onChange={cambiar} required />
      </div>
      <div className="col-sm-6">
        <label className="form-label" htmlFor="c-apellido">Apellido</label>
        <input id="c-apellido" name="apellido" className="form-control" value={form.apellido} onChange={cambiar} />
      </div>
      <div className="col-sm-7">
        <label className="form-label" htmlFor="c-email">Correo</label>
        <input id="c-email" type="email" name="email" className="form-control" value={form.email} onChange={cambiar}
          disabled={esGoogle} required />
        {esGoogle && <div className="form-text">Tu cuenta usa Google, por eso el correo no se puede cambiar.</div>}
      </div>
      <div className="col-sm-5">
        <label className="form-label" htmlFor="c-telefono">Teléfono</label>
        <div className="input-group">
          <span className="input-group-text">+56</span>
          <input id="c-telefono" name="telefono" className="form-control" inputMode="numeric" placeholder="912345678"
            value={form.telefono} onChange={cambiar} required />
        </div>
      </div>
      <div className="col-sm-6">
        <label className="form-label" htmlFor="c-region">Región</label>
        <select id="c-region" name="region" className="form-select" value={form.region} onChange={cambiar} required>
          <option value="">Selecciona una región</option>
          {Object.keys(regiones).map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      <div className="col-sm-6">
        <label className="form-label" htmlFor="c-comuna">Comuna</label>
        <select id="c-comuna" name="comuna" className="form-select" value={form.comuna} onChange={cambiar}
          disabled={!form.region} required>
          <option value="">{form.region ? 'Selecciona una comuna' : 'Primero elige la región'}</option>
          {comunas.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="col-12">
        <label className="form-label" htmlFor="c-direccion">Dirección</label>
        <input id="c-direccion" name="direccion" className="form-control" placeholder="Calle, número, depto."
          value={form.direccion} onChange={cambiar} required />
      </div>

      {mensaje && <div className="col-12"><div className={`alert alert-${mensaje.tipo} py-2 m-0`} role="status">{mensaje.texto}</div></div>}

      <div className="col-12 d-flex gap-2">
        <button className="btn btn-gamer" disabled={guardando || !cambiado}>{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
        <button type="button" className="btn btn-outline-secondary" disabled={!cambiado} onClick={() => { setForm(inicial); setMensaje(null) }}>Descartar</button>
      </div>
    </form>
  )
}

function Seguridad({ usuario }) {
  const api = useApi()
  const [form, setForm] = useState({ password: '', confirmar: '' })
  const [mensaje, setMensaje] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const completo = usuario.region && usuario.comuna && usuario.direccion

  const guardar = async (e) => {
    e.preventDefault()
    if (!completo) return setMensaje({ tipo: 'danger', texto: 'Completa tus datos personales (región, comuna y dirección) antes de cambiar la contraseña.' })
    if (form.password.length < 6) return setMensaje({ tipo: 'danger', texto: 'La contraseña debe tener al menos 6 caracteres.' })
    if (form.password !== form.confirmar) return setMensaje({ tipo: 'danger', texto: 'Las contraseñas no coinciden.' })
    setGuardando(true)
    try {
      await api(`/api/usuarios/${usuario.id}`, {
        method: 'PUT',
        body: {
          nombre: usuario.nombre,
          apellido: usuario.apellido || null,
          email: usuario.email,
          telefono: usuario.telefono || null,
          region: usuario.region,
          comuna: usuario.comuna,
          direccion: usuario.direccion,
          password: form.password,
        },
      })
      setForm({ password: '', confirmar: '' })
      setMensaje({ tipo: 'success', texto: 'Tu contraseña se actualizó.' })
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: err.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className="row g-3" style={{ maxWidth: 560 }}>
      {usuario.proveedor === 'GOOGLE' && (
        <div className="col-12"><div className="alert alert-info py-2 small m-0">
          Tu cuenta entra con Google. Si defines una contraseña, también podrás iniciar sesión con tu correo.
        </div></div>
      )}
      <div className="col-sm-6">
        <label className="form-label" htmlFor="s-pass">Nueva contraseña</label>
        <input id="s-pass" type="password" className="form-control" autoComplete="new-password" minLength={6}
          value={form.password} onChange={(e) => { setMensaje(null); setForm({ ...form, password: e.target.value }) }} required />
        <div className="form-text">Mínimo 6 caracteres.</div>
      </div>
      <div className="col-sm-6">
        <label className="form-label" htmlFor="s-conf">Confirmar contraseña</label>
        <input id="s-conf" type="password" className="form-control" autoComplete="new-password"
          value={form.confirmar} onChange={(e) => { setMensaje(null); setForm({ ...form, confirmar: e.target.value }) }} required />
      </div>
      {mensaje && <div className="col-12"><div className={`alert alert-${mensaje.tipo} py-2 m-0`} role="status">{mensaje.texto}</div></div>}
      <div className="col-12">
        <button className="btn btn-gamer" disabled={guardando}>{guardando ? 'Guardando…' : 'Cambiar contraseña'}</button>
      </div>
    </form>
  )
}

function MisPedidos() {
  const api = useApi()
  const [pedidos, setPedidos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/pedidos')
      .then((lista) => setPedidos([...lista].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))))
      .catch((e) => setError(e.message))
  }, [api])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!pedidos) return <p>Cargando pedidos…</p>
  if (pedidos.length === 0) {
    return <p className="m-0">Aún no tienes pedidos. <Link to="/productos">Descubrir productos</Link></p>
  }

  return (
    <>
      <p className="small text-muted">{pedidos.length} pedido(s) · total comprado {precioCLP(pedidos.reduce((t, p) => t + p.total, 0))}</p>
      {pedidos.map((p) => (
        <details key={p.id} className="pedido-detalle">
          <summary><strong>Pedido #{p.id}</strong> · {fechaHora(p.fecha)} · <strong>{precioCLP(p.total)}</strong></summary>
          <table className="table table-sm m-0 mt-2">
            <thead><tr><th>Producto</th><th className="text-end">Cant.</th><th className="text-end">Precio</th><th className="text-end">Subtotal</th></tr></thead>
            <tbody>
              {p.items.map((i) => (
                <tr key={i.codigo}>
                  <td><Link to={`/productos/${i.codigo}`}>{i.nombre}</Link></td>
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
  )
}

const SECCIONES = [['datos', 'Mis datos'], ['seguridad', 'Contraseña'], ['pedidos', 'Mis pedidos']]

export default function Cuenta() {
  const { usuario } = useAuth()
  const [seccion, setSeccion] = useState('datos')

  if (!usuario) return <Navigate to="/login" replace state={{ desde: '/cuenta' }} />

  return (
    <>
      <h1 className="mb-1">Mi cuenta</h1>
      <p className="text-muted">{usuario.nombre} {usuario.apellido} · {usuario.email}</p>

      <ul className="nav nav-tabs admin-tabs mb-4">
        {SECCIONES.map(([id, texto]) => (
          <li className="nav-item" key={id}>
            <button type="button" className={`nav-link ${seccion === id ? 'active' : ''}`} onClick={() => setSeccion(id)}>{texto}</button>
          </li>
        ))}
      </ul>

      <section className="panel">
        {seccion === 'datos' && <DatosPersonales usuario={usuario} />}
        {seccion === 'seguridad' && <Seguridad usuario={usuario} />}
        {seccion === 'pedidos' && <MisPedidos />}
      </section>
    </>
  )
}