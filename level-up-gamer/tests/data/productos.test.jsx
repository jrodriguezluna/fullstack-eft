import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { precioCLP, alFallar, useProductos, useProducto } from '../../src/data/productos'
import { mockFetch, normalizar } from '../utils'

describe('precioCLP', () => {
  it('formatea en pesos chilenos sin decimales', () => {
    expect(normalizar(precioCLP(29990))).toBe('$29.990')
    expect(normalizar(precioCLP(0))).toBe('$0')
  })
})

describe('alFallar', () => {
  it('cambia la imagen por un placeholder y evita bucles de error', () => {
    const img = { onerror: () => {}, src: '' }
    alFallar({ nombre: 'Mouse Gamer' })({ currentTarget: img })
    expect(img.onerror).toBeNull()
    expect(img.src).toContain('placehold.co')
    expect(img.src).toContain(encodeURIComponent('Mouse Gamer'))
  })
})

describe('useProductos', () => {
  it('carga productos y completa imagen y descripción faltantes', async () => {
    mockFetch({ 'GET /api/productos': [{ codigo: 'AC001', nombre: 'Mouse', precio: 1, stock: 1, categoria: 'X' }] })
    const { result } = renderHook(() => useProductos())
    expect(result.current.cargando).toBe(true)
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.productos[0].imagen).toBe('/img/AC001.jpg')
    expect(result.current.productos[0].descripcion).toBe('Mouse.')
    expect(result.current.error).toBeNull()
  })

  it('respeta imagen y descripción que vienen de la BD', async () => {
    mockFetch({ 'GET /api/productos': [{ codigo: 'A', nombre: 'N', imagen: '/uploads/a.png', descripcion: 'desc' }] })
    const { result } = renderHook(() => useProductos())
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.productos[0]).toMatchObject({ imagen: '/uploads/a.png', descripcion: 'desc' })
  })

  it('expone el error cuando la API responde con fallo', async () => {
    mockFetch({ 'GET /api/productos': { __status: 500, body: {} } })
    const { result } = renderHook(() => useProductos())
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.error).toBe('Error 500')
    expect(result.current.productos).toEqual([])
  })

  it('expone el error cuando falla la red', async () => {
    mockFetch({ 'GET /api/productos': new Error('Failed to fetch') })
    const { result } = renderHook(() => useProductos())
    await waitFor(() => expect(result.current.error).toBe('Failed to fetch'))
  })
})

describe('useProducto', () => {
  it('trae un producto por código', async () => {
    const f = mockFetch({ 'GET /api/productos/JU001': { codigo: 'JU001', nombre: 'Catan' } })
    const { result } = renderHook(() => useProducto('JU001'))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.producto.nombre).toBe('Catan')
    expect(f).toHaveBeenCalledWith('/api/productos/JU001')
  })

  it('devuelve null si no existe (404)', async () => {
    mockFetch({ 'GET /api/productos/NOPE': { __status: 404, body: {} } })
    const { result } = renderHook(() => useProducto('NOPE'))
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.producto).toBeNull()
  })

  it('vuelve a pedir cuando cambia el código', async () => {
    const f = mockFetch({
      'GET /api/productos/A': { codigo: 'A', nombre: 'Uno' },
      'GET /api/productos/B': { codigo: 'B', nombre: 'Dos' },
    })
    const { result, rerender } = renderHook(({ c }) => useProducto(c), { initialProps: { c: 'A' } })
    await waitFor(() => expect(result.current.producto?.nombre).toBe('Uno'))
    rerender({ c: 'B' })
    await waitFor(() => expect(result.current.producto?.nombre).toBe('Dos'))
    expect(f).toHaveBeenCalledTimes(2)
  })
})
