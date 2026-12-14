import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { CarritoProvider, useCarrito } from '../../src/context/CarritoContext'
import { producto } from '../utils'

const montar = () => renderHook(() => useCarrito(), { wrapper: CarritoProvider })

describe('CarritoContext', () => {
  it('parte vacío', () => {
    const { result } = montar()
    expect(result.current.items).toEqual([])
    expect(result.current.unidades).toBe(0)
    expect(result.current.total).toBe(0)
  })

  it('agrega un producto nuevo con cantidad 1', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), 1))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0]).toMatchObject({ codigo: 'JU001', cantidad: 1 })
  })

  it('suma cantidades del mismo producto sin duplicar líneas', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), 2))
    act(() => result.current.cambiar(producto(), 3))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].cantidad).toBe(5)
  })

  it('no supera el stock disponible', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto({ stock: 3 }), 10))
    expect(result.current.items[0].cantidad).toBe(3)
    act(() => result.current.cambiar(producto({ stock: 3 }), 1))
    expect(result.current.items[0].cantidad).toBe(3)
  })

  it('quita el producto cuando la cantidad llega a 0 o menos', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), 2))
    act(() => result.current.cambiar(producto(), -2))
    expect(result.current.items).toEqual([])
  })

  it('no agrega nada si el primer cambio es negativo', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), -1))
    expect(result.current.items).toEqual([])
  })

  it('calcula unidades y total', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto({ codigo: 'A', precio: 1000 }), 2))
    act(() => result.current.cambiar(producto({ codigo: 'B', precio: 500 }), 3))
    expect(result.current.unidades).toBe(5)
    expect(result.current.total).toBe(3500)
  })

  it('vaciar elimina todo', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), 2))
    act(() => result.current.vaciar())
    expect(result.current.items).toEqual([])
  })

  it('persiste en localStorage', () => {
    const { result } = montar()
    act(() => result.current.cambiar(producto(), 2))
    expect(JSON.parse(localStorage.getItem('carrito'))[0]).toMatchObject({ codigo: 'JU001', cantidad: 2 })
  })

  it('recupera el carrito guardado al iniciar', () => {
    localStorage.setItem('carrito', JSON.stringify([{ ...producto(), cantidad: 4 }]))
    const { result } = montar()
    expect(result.current.unidades).toBe(4)
  })

  it('ignora un localStorage corrupto', () => {
    localStorage.setItem('carrito', '{no es json')
    const { result } = montar()
    expect(result.current.items).toEqual([])
  })
})
