import { describe, it, expect } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { parrafos, fechaLarga, useBlogs, useBlog } from '../../src/data/blogs'
import { mockFetch } from '../utils'

describe('parrafos', () => {
  it('separa por líneas en blanco y limpia espacios', () => {
    expect(parrafos('Uno\n\nDos  \n\n\n  Tres')).toEqual(['Uno', 'Dos', 'Tres'])
  })
  it('mantiene un salto simple dentro del mismo párrafo', () => {
    expect(parrafos('línea 1\nlínea 2')).toEqual(['línea 1\nlínea 2'])
  })
  it('tolera null, undefined y vacío', () => {
    expect(parrafos(null)).toEqual([])
    expect(parrafos(undefined)).toEqual([])
    expect(parrafos('   ')).toEqual([])
  })
})

describe('fechaLarga', () => {
  it('formatea en español', () => {
    const t = fechaLarga('2025-03-15T12:00:00')
    expect(t).toMatch(/15/)
    expect(t.toLowerCase()).toMatch(/marzo/)
    expect(t).toMatch(/2025/)
  })
  it('devuelve vacío si no hay fecha', () => {
    expect(fechaLarga(null)).toBe('')
    expect(fechaLarga('')).toBe('')
  })
})

describe('useBlogs', () => {
  it('ordena del más nuevo al más antiguo y desempata por id', async () => {
    mockFetch({
      'GET /api/blogs': [
        { id: 1, creadoEn: '2025-01-01T10:00:00' },
        { id: 3, creadoEn: '2025-02-01T10:00:00' },
        { id: 2, creadoEn: '2025-02-01T10:00:00' },
      ],
    })
    const { result } = renderHook(() => useBlogs())
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.blogs.map((b) => b.id)).toEqual([3, 2, 1])
  })

  it('reporta error si la API falla', async () => {
    mockFetch({ 'GET /api/blogs': { __status: 503, body: {} } })
    const { result } = renderHook(() => useBlogs())
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.error).toBe('Error 503')
  })
})

describe('useBlog', () => {
  it('trae un artículo', async () => {
    mockFetch({ 'GET /api/blogs/7': { id: 7, titulo: 'Hola' } })
    const { result } = renderHook(() => useBlog(7))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.blog.titulo).toBe('Hola')
  })
  it('devuelve null si no existe', async () => {
    mockFetch({ 'GET /api/blogs/8': { __status: 404, body: {} } })
    const { result } = renderHook(() => useBlog(8))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.blog).toBeNull()
  })
})
