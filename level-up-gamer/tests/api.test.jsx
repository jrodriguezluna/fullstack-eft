import { describe, it, expect } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { AuthProvider } from '../src/context/AuthContext'
import { useApi, fechaHora } from '../src/api'
import { mockFetch, usuarioCliente } from './utils'

const montar = (conSesion = true) => {
  if (conSesion) localStorage.setItem('usuario', JSON.stringify(usuarioCliente()))
  return renderHook(() => useApi(), { wrapper: AuthProvider })
}

describe('useApi', () => {
  it('envía el token Bearer', async () => {
    const f = mockFetch({ 'GET /api/x': { ok: 1 } })
    const { result } = montar()
    expect(await result.current('/api/x')).toEqual({ ok: 1 })
    expect(f.llamadas[0].opciones.headers.Authorization).toBe('Bearer tok-cliente')
  })

  it('serializa el body como JSON con Content-Type', async () => {
    const f = mockFetch({ 'POST /api/x': { id: 1 } })
    const { result } = montar()
    await result.current('/api/x', { method: 'POST', body: { a: 1 } })
    const { headers, body, method } = f.llamadas[0].opciones
    expect(method).toBe('POST')
    expect(headers['Content-Type']).toBe('application/json')
    expect(body).toBe('{"a":1}')
  })

  it('envía FormData sin forzar Content-Type', async () => {
    const f = mockFetch({ 'POST /api/img': { url: '/u/a.png' } })
    const { result } = montar()
    const fd = new FormData()
    await result.current('/api/img', { method: 'POST', formData: fd })
    expect(f.llamadas[0].opciones.body).toBe(fd)
    expect(f.llamadas[0].opciones.headers['Content-Type']).toBeUndefined()
  })

  it('devuelve null en 204', async () => {
    mockFetch({ 'DELETE /api/x/1': { __status: 204, body: undefined } })
    const { result } = montar()
    expect(await result.current('/api/x/1', { method: 'DELETE' })).toBeNull()
  })

  it('401 cierra la sesión y lanza error', async () => {
    mockFetch({ 'GET /api/x': { __status: 401, body: {} } })
    const { result } = montar()
    await act(async () => {
      await expect(result.current('/api/x')).rejects.toThrow('Tu sesión expiró')
    })
    await waitFor(() => expect(localStorage.getItem('usuario')).toBeNull())
  })

  it('403 informa falta de permisos', async () => {
    mockFetch({ 'GET /api/x': { __status: 403, body: {} } })
    const { result } = montar()
    await expect(result.current('/api/x')).rejects.toThrow('No tienes permisos')
  })

  it('usa el mensaje del backend en otros errores', async () => {
    mockFetch({ 'GET /api/x': { __status: 400, body: { mensaje: 'Dato inválido' } } })
    const { result } = montar()
    await expect(result.current('/api/x')).rejects.toThrow('Dato inválido')
  })

  it('usa "Error <status>" si no hay mensaje', async () => {
    mockFetch({ 'GET /api/x': { __status: 500, body: undefined } })
    const { result } = montar()
    await expect(result.current('/api/x')).rejects.toThrow('Error 500')
  })
})

describe('fechaHora', () => {
  it('devuelve un guion largo si no hay fecha', () => {
    expect(fechaHora(null)).toBe('—')
  })
  it('formatea fecha y hora', () => {
    expect(fechaHora('2025-03-15T14:30:00')).toMatch(/15/)
  })
})
