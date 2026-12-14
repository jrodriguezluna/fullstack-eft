import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Detalle from '../../src/pages/Detalle'
import { renderApp, mockFetch, producto, normalizar } from '../utils'

const montar = (p = producto(), opts = {}) => {
  mockFetch({ [`GET /api/productos/${p.codigo}`]: p })
  return renderApp(<Detalle />, { ruta: `/productos/${p.codigo}`, path: '/productos/:codigo', ...opts })
}

const carritoGuardado = () => JSON.parse(localStorage.getItem('carrito'))

describe('Detalle', () => {
  it('muestra la ficha del producto', async () => {
    montar()
    expect(await screen.findByRole('heading', { name: 'Catan' })).toBeInTheDocument()
    expect(normalizar(document.body.textContent)).toContain('$29.990')
    expect(screen.getByText('Juego de estrategia')).toBeInTheDocument()
    expect(screen.getByText('Código: JU001')).toBeInTheDocument()
  })

  it('producto inexistente: mensaje y enlace para volver', async () => {
    mockFetch({ 'GET /api/productos/NOPE': { __status: 404, body: {} } })
    renderApp(<Detalle />, { ruta: '/productos/NOPE', path: '/productos/:codigo' })
    expect(await screen.findByText('Producto no encontrado.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver a productos' })).toHaveAttribute('href', '/productos')
  })

  describe('estado del stock', () => {
    it('stock alto', async () => {
      montar(producto({ stock: 20 }))
      expect(await screen.findByText('Stock disponible')).toBeInTheDocument()
    })
    it('pocas unidades (≤ 5)', async () => {
      montar(producto({ stock: 3 }))
      expect(await screen.findByText('¡Últimas 3 unidades!')).toBeInTheDocument()
    })
    it('sin stock: no se puede comprar', async () => {
      montar(producto({ stock: 0 }))
      expect(await screen.findByText('Sin stock')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Añadir al carrito' })).not.toBeInTheDocument()
      expect(screen.getByText('Este producto no está disponible por ahora.')).toBeInTheDocument()
    })
  })

  describe('selector de cantidad', () => {
    it('no baja de 1 ni sube más allá del stock', async () => {
      montar(producto({ stock: 2 }))
      await screen.findByRole('heading', { name: 'Catan' })
      const menos = screen.getByRole('button', { name: 'Menos' })
      const mas = screen.getByRole('button', { name: 'Más' })
      expect(menos).toBeDisabled()
      await userEvent.click(mas)
      expect(mas).toBeDisabled()
      expect(screen.getByText('(2 disponibles)')).toBeInTheDocument()
      await userEvent.click(menos)
      expect(menos).toBeDisabled()
    })

    it('el total se recalcula con la cantidad', async () => {
      montar(producto({ precio: 1000, stock: 10 }))
      await screen.findByRole('heading', { name: 'Catan' })
      await userEvent.click(screen.getByRole('button', { name: 'Más' }))
      await userEvent.click(screen.getByRole('button', { name: 'Más' }))
      expect(normalizar(screen.getByText(/^Total:/).textContent)).toContain('$3.000')
    })
  })

  it('añadir al carrito guarda la cantidad elegida y confirma', async () => {
    montar()
    await screen.findByRole('heading', { name: 'Catan' })
    await userEvent.click(screen.getByRole('button', { name: 'Más' }))
    await userEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }))
    expect(carritoGuardado()).toEqual([expect.objectContaining({ codigo: 'JU001', cantidad: 2 })])
    expect(screen.getByRole('status')).toHaveTextContent('Añadido al carrito')
    expect(screen.getByRole('link', { name: 'Ver carrito' })).toHaveAttribute('href', '/carrito')
    expect(screen.getByText('Ya tienes 2 en tu carrito.')).toBeInTheDocument()
  })

  it('descuenta lo que ya está en el carrito de lo disponible', async () => {
    montar(producto({ stock: 5 }), { carrito: [{ ...producto({ stock: 5 }), cantidad: 4 }] })
    expect(await screen.findByText('(1 disponibles)')).toBeInTheDocument()
  })

  it('si el carrito ya tiene todo el stock, no permite añadir más', async () => {
    montar(producto({ stock: 3 }), { carrito: [{ ...producto({ stock: 3 }), cantidad: 3 }] })
    expect(await screen.findByText('Ya tienes en tu carrito todo el stock disponible.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Añadir al carrito' })).not.toBeInTheDocument()
  })

  it('"Comprar ahora" agrega y navega al carrito', async () => {
    montar()
    await screen.findByRole('heading', { name: 'Catan' })
    await userEvent.click(screen.getByRole('button', { name: 'Comprar ahora' }))
    expect(carritoGuardado()[0]).toMatchObject({ codigo: 'JU001', cantidad: 1 })
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/carrito')
  })
})
