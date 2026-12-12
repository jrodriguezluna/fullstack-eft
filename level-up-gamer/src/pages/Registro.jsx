import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import { regiones } from '../data/regiones'
import PanelAcceso from '../components/PanelAcceso'

const googleActivo = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)
const inicial = { nombre: '', apellido: '', email: '', telefono: '', region: '', comuna: '', direccion: '', password: '', confirmar: '' }

export default function Registro() {
  const { registro, loginGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.desde || '/'
  const [form, setForm] = useState(inicial)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => {
    const { name, value } = e.target
    if (name === 'region') return setForm({ ...form, region: value, comuna: '' }) // al cambiar región se reinicia la comuna
    if (name === 'telefono') return setForm({ ...form, telefono: value.replace(/\D/g, '').slice(0, 9) }) // solo números
    setForm({ ...form, [name]: value })
  }

  const ejecutar = async (accion) => {
    setError('')
    setEnviando(true)
    try {
      await accion()
      navigate(destino)
    } catch (e) {
      setError(e.message)
    } finally {
      setEnviando(false)
    }
  }

  const enviar = (e) => {
    e.preventDefault()
    if (!/^9\d{8}$/.test(form.telefono)) return setError('El teléfono debe tener 9 dígitos y empezar con 9.')
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.')
    if (form.password !== form.confirmar) return setError('Las contraseñas no coinciden.')
    const { confirmar, ...datos } = form
    ejecutar(() => registro({ ...datos, telefono: '+56' + datos.telefono }))
  }

  const comunas = form.region ? [...regiones[form.region]].sort((a, b) => a.localeCompare(b, 'es')) : []

  return (
    <div className="acceso acceso-amplio mx-auto">
      <PanelAcceso titulo="Crea tu cuenta y sube de nivel" />

      <div className="acceso-form">
        <h1 className="h3 mb-4">Crear cuenta</h1>

        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

        <form onSubmit={enviar}>
          <fieldset className="row g-3 mb-4">
            <legend className="seccion-form">Datos personales</legend>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="nombre">Nombre</label>
              <input id="nombre" name="nombre" className="form-control" autoComplete="given-name"
                value={form.nombre} onChange={cambiar} required />
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="apellido">Apellido</label>
              <input id="apellido" name="apellido" className="form-control" autoComplete="family-name"
                value={form.apellido} onChange={cambiar} required />
            </div>
            <div className="col-sm-7">
              <label className="form-label" htmlFor="email">Correo</label>
              <input id="email" type="email" name="email" className="form-control" autoComplete="email"
                value={form.email} onChange={cambiar} required />
            </div>
            <div className="col-sm-5">
              <label className="form-label" htmlFor="telefono">Teléfono</label>
              <div className="input-group">
                <span className="input-group-text">+56</span>
                <input id="telefono" name="telefono" className="form-control" inputMode="numeric" autoComplete="tel-national"
                  placeholder="912345678" value={form.telefono} onChange={cambiar} required />
              </div>
            </div>
          </fieldset>

          <fieldset className="row g-3 mb-4">
            <legend className="seccion-form">Dirección de envío</legend>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="region">Región</label>
              <select id="region" name="region" className="form-select" value={form.region} onChange={cambiar} required>
                <option value="">Selecciona una región</option>
                {Object.keys(regiones).map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="comuna">Comuna</label>
              <select id="comuna" name="comuna" className="form-select" value={form.comuna} onChange={cambiar}
                disabled={!form.region} required>
                <option value="">{form.region ? 'Selecciona una comuna' : 'Primero elige la región'}</option>
                {comunas.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="direccion">Dirección</label>
              <input id="direccion" name="direccion" className="form-control" autoComplete="street-address"
                placeholder="Calle, número, depto." value={form.direccion} onChange={cambiar} required />
            </div>
          </fieldset>

          <fieldset className="row g-3 mb-4">
            <legend className="seccion-form">Contraseña</legend>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="password">Contraseña</label>
              <input id="password" type="password" name="password" className="form-control" autoComplete="new-password"
                value={form.password} onChange={cambiar} required minLength={6} />
              <div className="form-text">Mínimo 6 caracteres.</div>
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="confirmar">Confirmar contraseña</label>
              <input id="confirmar" type="password" name="confirmar" className="form-control" autoComplete="new-password"
                value={form.confirmar} onChange={cambiar} required />
            </div>
          </fieldset>

          <button className="btn btn-gamer w-100" disabled={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        {googleActivo && (
          <>
            <div className="separador my-4"><span>o</span></div>
            <div className="d-flex justify-content-center">
              <GoogleLogin
                onSuccess={(r) => ejecutar(() => loginGoogle(r.credential))}
                onError={() => setError('No se pudo registrar con Google.')}
                text="signup_with"
                shape="pill"
                locale="es"
              />
            </div>
          </>
        )}

        <p className="text-center mt-4 mb-0">
          ¿Ya tienes cuenta? <Link to="/login" state={location.state}>Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  )
}