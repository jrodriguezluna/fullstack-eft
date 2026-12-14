import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import BlogDetalle from '../../src/pages/BlogDetalle'
import { renderApp, mockFetch } from '../utils'

const articulo = {
  id: 5, titulo: 'Guía de setups', etiqueta: 'Guías', autor: 'Equipo', imagen: null,
  creadoEn: '2025-03-01T10:00:00', actualizadoEn: '2025-03-01T10:00:30',
  introduccion: 'Introducción del artículo',
  secciones: [{ id: 1, titulo: 'Monitor', texto: 'Primer párrafo\n\nSegundo párrafo' }],
  consejo: 'Cuida tu postura',
}
const otros = [1, 2, 3, 4].map((id) => ({ id, titulo: `Otro ${id}`, etiqueta: 'X', creadoEn: `2025-01-0${id}T10:00:00`, secciones: [] }))

const montar = (art = articulo) => {
  mockFetch({ 'GET /api/blogs/5': art, 'GET /api/blogs': [art, ...otros] })
  return renderApp(<BlogDetalle />, { ruta: '/blogs/5', path: '/blogs/:id' })
}

describe('BlogDetalle', () => {
  it('muestra el artículo completo', async () => {
    montar()
    expect(await screen.findByRole('heading', { level: 1, name: 'Guía de setups' })).toBeInTheDocument()
    expect(screen.getByText('Introducción del artículo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Monitor' })).toBeInTheDocument()
    expect(screen.getByText('Cuida tu postura')).toBeInTheDocument()
    expect(screen.getByText(/Por Equipo/)).toBeInTheDocument()
  })

  it('divide el texto de cada sección en párrafos', async () => {
    montar()
    await screen.findByText('Primer párrafo')
    expect(screen.getByText('Segundo párrafo').tagName).toBe('P')
  })

  it('no muestra "Actualizado" si la edición fue casi inmediata (< 1 min)', async () => {
    montar()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText(/Actualizado el/)).not.toBeInTheDocument()
  })

  it('muestra "Actualizado" si se editó mucho después', async () => {
    montar({ ...articulo, actualizadoEn: '2025-03-10T10:00:00' })
    expect(await screen.findByText(/Actualizado el/)).toBeInTheDocument()
  })

  it('omite el consejo cuando no existe', async () => {
    montar({ ...articulo, consejo: null })
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByText(/Consejo/)).not.toBeInTheDocument()
  })

  it('sugiere hasta 3 artículos distintos al actual', async () => {
    montar()
    await screen.findByRole('heading', { name: 'Sigue leyendo' })
    const sugeridos = screen.getAllByRole('heading', { level: 3 })
    expect(sugeridos).toHaveLength(3)
    expect(sugeridos.map((h) => h.textContent)).not.toContain('Guía de setups')
  })

  it('artículo inexistente: mensaje y enlace de vuelta', async () => {
    mockFetch({ 'GET /api/blogs/5': { __status: 404, body: {} }, 'GET /api/blogs': [] })
    renderApp(<BlogDetalle />, { ruta: '/blogs/5', path: '/blogs/:id' })
    expect(await screen.findByText('Artículo no encontrado.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al blog' })).toHaveAttribute('href', '/blogs')
  })
})
