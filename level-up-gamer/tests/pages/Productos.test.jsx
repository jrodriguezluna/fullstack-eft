import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Productos from '../../src/pages/Productos'
import { renderApp, mockFetch, producto } from '../utils'

const catalogo = [
  producto({ codigo: 'JU001', nombre: 'Catan', categoria: 'Juegos de Mesa', precio: 30000 }),
  producto({ codigo: 'AC001', nombre: 'Mouse Gamer', categoria: 'Accesorios', precio: 20000 }),
  producto({ codigo: 'CO001', nombre: 'Consola X', categoria: 'Consolas', precio: 400000 }),
]

const nombresVisibles = () =>
  screen.getAllByRole('heading', { level: 5 }).map((h) => h.textContent).filter((t) => t !== 'Filtros')

async function montar() {
  mockFetch({ 'GET /api/productos': catalogo })
  renderApp(<Productos />)
  await screen.findByRole('link', { name: 'Catan' })
}

describe('Productos', () => {
  it('muestra cargando y luego el catálogo completo', async () => {
    mockFetch({ 'GET /api/productos': catalogo })
    renderApp(<Productos />)
    expect(screen.getByText('Cargando productos…')).toBeInTheDocument()
    await screen.findByRole('link', { name: 'Catan' })
    expect(nombresVisibles()).toHaveLength(3)
  })

  it('muestra error si falla la API', async () => {
    mockFetch({ 'GET /api/productos': { __status: 500, body: {} } })
    renderApp(<Productos />)
    expect(await screen.findByText(/No se pudieron cargar los productos/)).toBeInTheDocument()
  })

  it('arma las categorías sin repetir a partir de los productos', async () => {
    await montar()
    const select = screen.getByLabelText('Categoría')
    const opciones = within(select).getAllByRole('option').map((o) => o.textContent)
    expect(opciones).toEqual(['Todas', 'Juegos de Mesa', 'Accesorios', 'Consolas'])
  })

  it('filtra por texto sin distinguir mayúsculas', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), '  MOUSE ')
    expect(nombresVisibles()).toEqual(['Mouse Gamer'])
  })

  it('filtra por categoría', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Consolas')
    expect(nombresVisibles()).toEqual(['Consola X'])
  })

  it('filtra por precio máximo (inclusive)', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Precio máximo'), '30000')
    expect(nombresVisibles().sort()).toEqual(['Catan', 'Mouse Gamer'])
  })

  it('ordena por precio ascendente y descendente', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'asc')
    expect(nombresVisibles()).toEqual(['Mouse Gamer', 'Catan', 'Consola X'])
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'desc')
    expect(nombresVisibles()).toEqual(['Consola X', 'Catan', 'Mouse Gamer'])
  })

  it('combina filtros y muestra mensaje cuando no hay resultados', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'catan')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Consolas')
    expect(screen.getByText(/No hay productos con esos filtros/)).toBeInTheDocument()
  })

  it('"Limpiar filtros" devuelve todo el catálogo', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'zzz')
    expect(screen.getByText(/No hay productos con esos filtros/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(nombresVisibles()).toHaveLength(3)
  })
})
