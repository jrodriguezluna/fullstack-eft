import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Admin from '../../../src/pages/admin/Admin'
import { renderApp, mockFetch, usuarioCliente, usuarioAdmin } from '../../utils'

const apiVacia = () => mockFetch({
  'GET /api/productos': [], 'GET /api/usuarios': [], 'GET /api/pedidos': [], 'GET /api/blogs': [],
})
const montar = (opts = {}) => renderApp(<Admin />, { ruta: '/admin', path: '/admin/*', ...opts })

describe('Admin (control de acceso)', () => {
  it('sin sesión redirige a login', () => {
    montar()
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/login')
  })

  it('un cliente ve "Acceso restringido" y nada del panel', () => {
    montar({ usuario: usuarioCliente() })
    expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Panel de administración' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
  })

  it('un cliente no dispara llamadas a la API de admin', () => {
    const f = apiVacia()
    montar({ usuario: usuarioCliente() })
    expect(f).not.toHaveBeenCalled()
  })

  it('un admin ve el panel con sus pestañas', async () => {
    apiVacia()
    montar({ usuario: usuarioAdmin() })
    expect(screen.getByRole('heading', { name: 'Panel de administración' })).toBeInTheDocument()
    expect(screen.getByText(/Root Admin · admin@levelup.cl/)).toBeInTheDocument()
    for (const t of ['Resumen', 'Productos', 'Usuarios', 'Blog']) {
      expect(screen.getByRole('link', { name: t })).toBeInTheDocument()
    }
    await screen.findByText('Ventas totales')
  })

  it('navega entre pestañas', async () => {
    apiVacia()
    montar({ usuario: usuarioAdmin() })
    await userEvent.click(screen.getByRole('link', { name: 'Productos' }))
    expect(await screen.findByRole('button', { name: '+ Nuevo producto' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Usuarios' }))
    expect(await screen.findByLabelText('Rol')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Blog' }))
    expect(await screen.findByRole('button', { name: '+ Nueva publicación' })).toBeInTheDocument()
  })

  it('una ruta admin desconocida vuelve al resumen', async () => {
    apiVacia()
    montar({ usuario: usuarioAdmin(), ruta: '/admin/loquesea' })
    expect(await screen.findByText('Ventas totales')).toBeInTheDocument()
  })
})
