import { describe, it, expect } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../src/context/AuthContext'
import { mockFetch, cuerpoDe, usuarioCliente } from '../utils'

const montar = () => renderHook(() => useAuth(), { wrapper: AuthProvider })

describe('AuthContext', () => {
  it('parte sin sesión', () => {
    const { result } = montar()
    expect(result.current.usuario).toBeNull()
  })

  it('login correcto guarda el usuario y el token', async () => {
    const f = mockFetch({ 'POST /api/auth/login': usuarioCliente() })
    const { result } = montar()
    await act(() => result.current.login('ana@correo.cl', 'secreto'))
    expect(result.current.usuario.token).toBe('tok-cliente')
    expect(JSON.parse(localStorage.getItem('usuario')).email).toBe('ana@correo.cl')
    expect(cuerpoDe(f.llamadas[0])).toEqual({ email: 'ana@correo.cl', password: 'secreto' })
  })

  it('login incorrecto lanza el mensaje del servidor y no deja sesión', async () => {
    mockFetch({ 'POST /api/auth/login': { __status: 401, body: { mensaje: 'Credenciales inválidas' } } })
    const { result } = montar()
    await expect(act(() => result.current.login('x@x.cl', 'mala'))).rejects.toThrow('Credenciales inválidas')
    expect(result.current.usuario).toBeNull()
    expect(localStorage.getItem('usuario')).toBeNull()
  })

  it('usa un mensaje genérico si el servidor no responde JSON', async () => {
    mockFetch({ 'POST /api/auth/login': { __status: 502, body: undefined } })
    const { result } = montar()
    await expect(act(() => result.current.login('a@a.cl', 'x'))).rejects.toThrow('No se pudo conectar con el servidor.')
  })

  it('loginGoogle envía la credencial', async () => {
    const f = mockFetch({ 'POST /api/auth/google': usuarioCliente({ proveedor: 'GOOGLE' }) })
    const { result } = montar()
    await act(() => result.current.loginGoogle('cred-123'))
    expect(cuerpoDe(f.llamadas[0])).toEqual({ credential: 'cred-123' })
    expect(result.current.usuario.proveedor).toBe('GOOGLE')
  })

  it('registro envía los datos y deja la sesión iniciada', async () => {
    const f = mockFetch({ 'POST /api/auth/registro': usuarioCliente() })
    const { result } = montar()
    await act(() => result.current.registro({ nombre: 'Ana', email: 'ana@correo.cl' }))
    expect(f.llamadas[0].url).toBe('/api/auth/registro')
    expect(result.current.usuario.nombre).toBe('Ana Pérez')
  })

  it('logout limpia estado y localStorage', async () => {
    localStorage.setItem('usuario', JSON.stringify(usuarioCliente()))
    const { result } = montar()
    expect(result.current.usuario).not.toBeNull()
    act(() => result.current.logout())
    expect(result.current.usuario).toBeNull()
    await waitFor(() => expect(localStorage.getItem('usuario')).toBeNull())
  })

  it('restaura la sesión guardada', () => {
    localStorage.setItem('usuario', JSON.stringify(usuarioCliente()))
    const { result } = montar()
    expect(result.current.usuario.email).toBe('ana@correo.cl')
  })

  it('ignora una sesión guardada sin token', () => {
    localStorage.setItem('usuario', JSON.stringify({ nombre: 'Sin token' }))
    const { result } = montar()
    expect(result.current.usuario).toBeNull()
  })

  it('ignora una sesión guardada corrupta', () => {
    localStorage.setItem('usuario', 'basura{')
    const { result } = montar()
    expect(result.current.usuario).toBeNull()
  })

  it('actualizarUsuario mezcla datos y conserva el token', () => {
    localStorage.setItem('usuario', JSON.stringify(usuarioCliente()))
    const { result } = montar()
    act(() => result.current.actualizarUsuario({ nombre: 'Nuevo Nombre' }))
    expect(result.current.usuario.nombre).toBe('Nuevo Nombre')
    expect(result.current.usuario.token).toBe('tok-cliente')
  })
})
