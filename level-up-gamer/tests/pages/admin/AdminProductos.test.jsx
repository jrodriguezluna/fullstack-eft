import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminProductos from '../../../src/pages/admin/AdminProductos'
import { renderApp, mockFetch, usuarioAdmin, producto } from '../../utils'

const lista = () => [
  producto({ codigo: 'B2', nombre: 'Beta', categoria: 'Consolas', precio: 300, stock: 0 }),
  producto({ codigo: 'A1', nombre: 'Alfa', categoria: 'Juegos', precio: 100, stock: 3 }),
  producto({ codigo: 'C3', nombre: 'Gamma', categoria: 'Juegos', precio: 200, stock: 50 }),
]

async function montar(rutas = {}) {
  const f = mockFetch({ 'GET /api/productos': lista(), ...rutas })
  renderApp(<AdminProductos />, { ruta: '/admin/productos', usuario: usuarioAdmin() })
  await screen.findByText('Alfa')
  return f
}
const codigos = () => screen.getAllByRole('row').slice(1).map((r) => within(r).queryByText(/^[A-Z]\d$/)?.textContent).filter(Boolean)

describe('AdminProductos', () => {
  it('lista los productos ordenados por código y muestra el resumen', async () => {
    await montar()
    expect(codigos()).toEqual(['A1', 'B2', 'C3'])
    expect(screen.getByText(/Mostrando 3 de 3 productos · 53 unidades/)).toBeInTheDocument()
  })

  it('ordena al hacer clic en una cabecera y alterna la dirección', async () => {
    await montar()
    await userEvent.click(screen.getByRole('button', { name: /^Precio/ }))
    expect(codigos()).toEqual(['A1', 'C3', 'B2'])
    await userEvent.click(screen.getByRole('button', { name: /^Precio/ }))
    expect(codigos()).toEqual(['B2', 'C3', 'A1'])
  })

  it('busca por nombre, código o categoría', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'consolas')
    expect(codigos()).toEqual(['B2'])
  })

  it('filtra por categoría', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Juegos')
    expect(codigos()).toEqual(['A1', 'C3'])
  })

  it('filtra por estado de stock', async () => {
    await montar()
    const stock = screen.getByLabelText('Stock')
    await userEvent.selectOptions(stock, 'agotado')
    expect(codigos()).toEqual(['B2'])
    await userEvent.selectOptions(stock, 'bajo')
    expect(codigos()).toEqual(['A1'])
    await userEvent.selectOptions(stock, 'ok')
    expect(codigos()).toEqual(['C3'])
  })

  it('sin coincidencias lo indica', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'nada')
    expect(screen.getByText('No hay productos con esos filtros.')).toBeInTheDocument()
  })

  it('"+ Nuevo producto" abre el formulario', async () => {
    await montar()
    await userEvent.click(screen.getByRole('button', { name: '+ Nuevo producto' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('"Editar" abre el formulario del producto', async () => {
    await montar()
    await userEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0])
    expect(screen.getByRole('dialog')).toHaveTextContent(/Alfa|A1/)
  })

  describe('eliminar', () => {
    it('pide confirmación y se puede cancelar sin llamar a la API', async () => {
      const f = await montar()
      await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
      expect(screen.getByRole('dialog')).toHaveTextContent('¿Seguro que quieres eliminar Alfa (A1)?')
      await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(f.llamadas.some((l) => l.metodo === 'DELETE')).toBe(false)
    })

    it('confirmar elimina el producto de la lista', async () => {
      const f = await montar({ 'DELETE /api/productos/A1': { __status: 204, body: undefined } })
      await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
      await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
      expect(await screen.findByText('Se eliminó "Alfa".')).toBeInTheDocument()
      expect(screen.queryByText('Alfa', { selector: '.fw-bold' })).not.toBeInTheDocument()
      expect(f.llamadas.find((l) => l.metodo === 'DELETE').url).toBe('/api/productos/A1')
    })

    it('si el backend rechaza, muestra el error y conserva el producto', async () => {
      await montar({ 'DELETE /api/productos/A1': { __status: 409, body: { mensaje: 'Tiene pedidos asociados' } } })
      await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
      await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('Tiene pedidos asociados')
      expect(screen.getByText('Alfa', { selector: '.fw-bold' })).toBeInTheDocument()
    })
  })

  it('si la carga falla muestra el error', async () => {
    mockFetch({ 'GET /api/productos': { __status: 500, body: { mensaje: 'Backend caído' } } })
    renderApp(<AdminProductos />, { ruta: '/admin/productos', usuario: usuarioAdmin() })
    expect(await screen.findByRole('alert')).toHaveTextContent('Backend caído')
  })
})
