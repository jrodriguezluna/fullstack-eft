import { useCallback } from 'react'
import { useAuth } from './context/AuthContext'

// Llamadas a la API con el token del usuario. Si el token venció (401) cierra la sesión.
export function useApi() {
  const { usuario, logout } = useAuth()
  const token = usuario?.token

  return useCallback(async (url, { method = 'GET', body, formData } = {}) => {
    const headers = { Authorization: `Bearer ${token}` }
    if (body !== undefined) headers['Content-Type'] = 'application/json'

    const r = await fetch(url, {
      method,
      headers,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    })

    if (r.status === 401) {
      logout()
      throw new Error('Tu sesión expiró. Inicia sesión de nuevo.')
    }
    if (r.status === 403) throw new Error('No tienes permisos para esta operación.')
    if (r.status === 204) return null

    const data = await r.json().catch(() => null)
    if (!r.ok) throw new Error(data?.mensaje || `Error ${r.status}`)
    return data
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])
}

export const fechaHora = (f) => (f ? new Date(f).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' }) : '—')
