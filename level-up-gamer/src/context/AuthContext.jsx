import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext()
export const useAuth = () => useContext(AuthContext)

const leer = () => {
  try {
    const usuario = JSON.parse(localStorage.getItem('usuario'))
    return usuario?.token ? usuario : null
  } catch {
    return null
  }
}

async function post(url, body) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.mensaje || 'No se pudo conectar con el servidor.')
  return data
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leer)

  useEffect(() => {
    if (usuario) localStorage.setItem('usuario', JSON.stringify(usuario))
    else localStorage.removeItem('usuario')
  }, [usuario])

  const login = async (email, password) => setUsuario(await post('/api/auth/login', { email, password }))
  const loginGoogle = async (credential) => setUsuario(await post('/api/auth/google', { credential }))
  const registro = async (datos) => setUsuario(await post('/api/auth/registro', datos))
  const logout = () => setUsuario(null)
  const actualizarUsuario = (datos) => setUsuario((u) => ({ ...u, ...datos })) // conserva el token

  return (
    <AuthContext.Provider value={{ usuario, login, loginGoogle, registro, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  )
}