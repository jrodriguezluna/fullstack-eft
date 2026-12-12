import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuth } from '../context/AuthContext'
import PanelAcceso from '../components/PanelAcceso'

const googleActivo = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

export default function Login() {
  const { login, loginGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.desde || '/' // vuelve a la página desde donde llegó
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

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
    ejecutar(() => login(form.email, form.password))
  }

  return (
    <div className="acceso mx-auto">
      <PanelAcceso titulo="Bienvenido de vuelta" />

      <div className="acceso-form">
        <h1 className="h3 mb-4">Iniciar sesión</h1>

        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

        <form onSubmit={enviar} className="d-grid gap-3">
          <label className="form-label m-0">Correo
            <input type="email" name="email" className="form-control mt-1" autoComplete="email"
              value={form.email} onChange={cambiar} required />
          </label>
          <label className="form-label m-0">Contraseña
            <input type="password" name="password" className="form-control mt-1" autoComplete="current-password"
              value={form.password} onChange={cambiar} required />
          </label>
          <button className="btn btn-gamer" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="separador my-4"><span>o</span></div>

        {googleActivo ? (
          <div className="d-flex justify-content-center">
            <GoogleLogin
              onSuccess={(r) => ejecutar(() => loginGoogle(r.credential))}
              onError={() => setError('No se pudo iniciar sesión con Google.')}
              text="continue_with"
              shape="pill"
              locale="es"
            />
          </div>
        ) : (
          <p className="small text-muted text-center m-0">
            Para activar Google, configura <code>VITE_GOOGLE_CLIENT_ID</code> en el archivo <code>.env</code>.
          </p>
        )}

        <p className="text-center mt-4 mb-0">
          ¿No tienes cuenta? <Link to="/registro" state={location.state}>Regístrate aquí</Link>
        </p>
      </div>
    </div>
  )
}