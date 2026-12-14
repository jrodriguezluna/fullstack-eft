import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import Home from '../../src/pages/Home'
import { renderApp, mockFetch, producto } from '../utils'

describe('Home', () => {
  it('muestra el hero con enlace a productos', async () => {
    mockFetch({ 'GET /api/productos': [] })
    renderApp(<Home />)
    expect(screen.getByRole('heading', { name: 'Sube de nivel tu setup' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver productos' })).toHaveAttribute('href', '/productos')
    await screen.findByRole('heading', { level: 1 })
  })

  it('muestra "Cargando" y luego solo los 4 primeros productos', async () => {
    mockFetch({ 'GET /api/productos': Array.from({ length: 6 }, (_, i) => producto({ codigo: `P${i}`, nombre: `Prod ${i}` })) })
    renderApp(<Home />)
    expect(screen.getByText('Cargando productos…')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Prod 0' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Prod 3' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Prod 4' })).not.toBeInTheDocument()
    expect(screen.queryByText('Cargando productos…')).not.toBeInTheDocument()
  })

  it('avisa si el backend no responde', async () => {
    mockFetch({ 'GET /api/productos': { __status: 500, body: {} } })
    renderApp(<Home />)
    expect(await screen.findByText(/No se pudieron cargar los productos \(Error 500\)/)).toBeInTheDocument()
  })
})
