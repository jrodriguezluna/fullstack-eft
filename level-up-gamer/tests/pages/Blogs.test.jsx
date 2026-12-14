import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blogs from '../../src/pages/Blogs'
import { renderApp, mockFetch } from '../utils'

const blog = (id, extra = {}) => ({
  id, titulo: `Artículo ${id}`, resumen: `Resumen ${id}`, etiqueta: 'Guías', autor: 'Equipo',
  creadoEn: `2025-0${id}-01T10:00:00`, imagen: null, secciones: [], ...extra,
})
const datos = [blog(1, { etiqueta: 'Noticias' }), blog(2), blog(3, { titulo: 'Zelda review', etiqueta: 'Reviews' })]

const montar = async () => {
  mockFetch({ 'GET /api/blogs': datos })
  renderApp(<Blogs />, { ruta: '/blogs' })
  await screen.findByRole('heading', { name: 'Zelda review' })
}

describe('Blogs', () => {
  it('muestra cargando y luego los artículos', async () => {
    mockFetch({ 'GET /api/blogs': datos })
    renderApp(<Blogs />, { ruta: '/blogs' })
    expect(screen.getByText('Cargando artículos…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Artículo 2' })).toBeInTheDocument()
  })

  it('destaca el más nuevo y lista el resto', async () => {
    await montar()
    expect(screen.getByText(/Lo último/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Leer artículo' })).toHaveAttribute('href', '/blogs/3')
    expect(screen.getByRole('heading', { name: 'Artículo 2' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Artículo 1' })).toBeInTheDocument()
  })

  it('crea un chip por etiqueta, ordenadas', async () => {
    await montar()
    const chips = screen.getAllByRole('button').map((b) => b.textContent)
    expect(chips).toEqual(['Todos', 'Guías', 'Noticias', 'Reviews'])
  })

  it('filtrar por etiqueta oculta al destacado y muestra solo esa etiqueta', async () => {
    await montar()
    await userEvent.click(screen.getByRole('button', { name: 'Noticias' }))
    expect(screen.queryByText(/Lo último/)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Artículo 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Zelda review' })).not.toBeInTheDocument()
  })

  it('busca por título o resumen', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar artículos'), 'zelda')
    expect(screen.getByRole('heading', { name: 'Zelda review' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Artículo 1' })).not.toBeInTheDocument()
  })

  it('sin coincidencias lo informa', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar artículos'), 'inexistente')
    expect(screen.getByText('No hay artículos con ese filtro.')).toBeInTheDocument()
  })

  it('sin publicaciones muestra un aviso', async () => {
    mockFetch({ 'GET /api/blogs': [] })
    renderApp(<Blogs />, { ruta: '/blogs' })
    expect(await screen.findByText(/Aún no hay publicaciones/)).toBeInTheDocument()
  })

  it('si falla la API muestra el error', async () => {
    mockFetch({ 'GET /api/blogs': { __status: 500, body: {} } })
    renderApp(<Blogs />, { ruta: '/blogs' })
    expect(await screen.findByText(/No se pudieron cargar los artículos/)).toBeInTheDocument()
  })
})
