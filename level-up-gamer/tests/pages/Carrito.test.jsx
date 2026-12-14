import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Carrito from '../../src/pages/Carrito'
import { renderApp, mockFetch, cuerpoDe, producto, usuarioCliente, normalizar } from '../utils'

const item = (extra = {}) => ({ ...producto({ precio: 10000, stock: 5 }), cantidad: 2, ...extra })
const texto = () => normalizar(document.body.textContent)

describe('Carrito', () => {
  it('vacío: invita a descubrir productos', () => {
    renderApp(<Carrito />, { ruta: '/carrito' })
    expect(screen.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Descubrir productos' })).toHaveAttribute('href', '/productos')
    expect(screen.queryByRole('button', { name: 'Finalizar compra' })).not.toBeInTheDocument()
  })

  it('lista productos con subtotal y resumen', () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item(), item({ codigo: 'B', nombre: 'Otro', precio: 5000, cantidad: 1 })] })
    expect(screen.getAllByRole('link', { name: 'Catan' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Otro' }).length).toBeGreaterThan(0)
    expect(texto()).toContain('Productos (3)')
    expect(texto()).toContain('$25.000') // total = 2*10000 + 5000
    expect(texto()).toContain('$20.000') // subtotal de la primera línea
  })

  it('los botones +/− modifican la cantidad', async () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item()] })
    await userEvent.click(screen.getByRole('button', { name: 'Agregar uno' }))
    expect(texto()).toContain('Productos (3)')
    await userEvent.click(screen.getByRole('button', { name: 'Quitar uno' }))
    await userEvent.click(screen.getByRole('button', { name: 'Quitar uno' }))
    expect(texto()).toContain('Productos (1)')
  })

  it('"+" se deshabilita al llegar al stock', () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item({ cantidad: 5 })] })
    expect(screen.getByRole('button', { name: 'Agregar uno' })).toBeDisabled()
  })

  it('"Eliminar" quita la línea completa', async () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item({ cantidad: 4 })] })
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(screen.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeInTheDocument()
  })

  it('invitado: pide iniciar sesión y recuerda volver al carrito', () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item()] })
    expect(screen.getByRole('status')).toHaveTextContent('necesitas iniciar sesión')
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Crear cuenta' })).toHaveAttribute('href', '/registro')
    expect(screen.queryByRole('button', { name: 'Finalizar compra' })).not.toBeInTheDocument()
  })

  it('con sesión muestra la dirección de envío', () => {
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item()], usuario: usuarioCliente() })
    expect(screen.getByText(/Calle 1 #123, Viña del Mar, Valparaíso/)).toBeInTheDocument()
  })

  it('finalizar compra: envía el pedido con token, confirma y vacía el carrito', async () => {
    const f = mockFetch({ 'POST /api/pedidos': { id: 77, total: 20000 } })
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item()], usuario: usuarioCliente() })
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))

    expect(await screen.findByText(/Pedido #77 registrado por/)).toBeInTheDocument()
    expect(screen.getByText(/¡Gracias por tu compra, Ana!/)).toBeInTheDocument()
    const llamada = f.llamadas[0]
    expect(llamada.opciones.headers.Authorization).toBe('Bearer tok-cliente')
    expect(cuerpoDe(llamada)).toEqual({ items: [{ codigo: 'JU001', cantidad: 2 }] })
    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([])
  })

  it('si el servidor rechaza el pedido muestra el error y conserva el carrito', async () => {
    mockFetch({ 'POST /api/pedidos': { __status: 400, body: { mensaje: 'Stock insuficiente para Catan' } } })
    renderApp(<Carrito />, { ruta: '/carrito', carrito: [item()], usuario: usuarioCliente() })
    await userEvent.click(screen.getByRole('button', { name: 'Finalizar compra' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Stock insuficiente para Catan')
    expect(JSON.parse(localStorage.getItem('carrito'))).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Finalizar compra' })).toBeEnabled()
  })
})
