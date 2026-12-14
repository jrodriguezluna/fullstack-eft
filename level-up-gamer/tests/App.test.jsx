import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { AuthProvider } from '../src/context/AuthContext'
import { CarritoProvider } from '../src/context/CarritoContext'
import { mockFetch, usuarioAdmin, usuarioCliente, producto } from './utils'

vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => null }))

function irA(ruta, usuario) {
  if (usuario) localStorage.setItem('usuario', JSON.stringify(usuario))
  return render(
    <MemoryRouter initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider><CarritoProvider><App /></CarritoProvider></AuthProvider>
    </MemoryRouter>
  )
}

const api = () => mockFetch({
  'GET /api/productos': [producto()],
  'GET /api/productos/JU001': producto(),
  'GET /api/blogs': [],
  'GET /api/usuarios': [], 'GET /api/pedidos': [],
})

describe('App (ruteo)', () => {
  it('siempre muestra navbar y footer', async () => {
    api()
    irA('/')
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    await screen.findByRole('link', { name: 'Catan' })
  })

  it.each([
    ['/', 'Sube de nivel tu setup'],
    ['/productos', 'Productos'],
    ['/nosotros', 'Hechos para gamers, por gamers'],
    ['/contacto', 'Hablemos'],
    ['/blogs', 'Blog'],
    ['/carrito', 'Tu carrito está vacío'],
    ['/login', 'Iniciar sesión'],
    ['/registro', 'Crear cuenta'],
  ])('%s renderiza su página', async (ruta, titulo) => {
    api()
    irA(ruta)
    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument()
  })

  it('/productos/:codigo muestra el detalle', async () => {
    api()
    irA('/productos/JU001')
    expect(await screen.findByRole('heading', { level: 1, name: 'Catan' })).toBeInTheDocument()
  })

  it('una ruta desconocida muestra "Página no encontrada"', () => {
    api()
    irA('/no-existe')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
  })

  it('/cuenta sin sesión lleva a login', async () => {
    api()
    irA('/cuenta')
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('/admin sin sesión lleva a login', async () => {
    api()
    irA('/admin')
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('/admin con cliente: acceso restringido', () => {
    api()
    irA('/admin', usuarioCliente())
    expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeInTheDocument()
  })

  it('/admin con administrador: panel', async () => {
    api()
    irA('/admin', usuarioAdmin())
    expect(await screen.findByRole('heading', { name: 'Panel de administración' })).toBeInTheDocument()
  })
})
