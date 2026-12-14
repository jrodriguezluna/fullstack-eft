import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from '../../src/components/Navbar'
import { renderApp, usuarioCliente, usuarioAdmin, producto } from '../utils'

describe('Navbar', () => {
  it('sin sesión muestra Login y Register', () => {
    renderApp(<Navbar />)
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/registro')
    expect(screen.queryByText(/Cerrar sesión/)).not.toBeInTheDocument()
  })

  it('muestra los enlaces principales', () => {
    renderApp(<Navbar />)
    for (const t of ['Productos', 'Nosotros', 'Blogs', 'Contacto']) {
      expect(screen.getByRole('link', { name: t })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'Level-Up Gamer' })).toHaveAttribute('href', '/')
  })

  it('con sesión saluda con el primer nombre y ofrece cerrar sesión', () => {
    renderApp(<Navbar />, { usuario: usuarioCliente() })
    expect(screen.getByRole('link', { name: 'Hola, Ana' })).toHaveAttribute('href', '/cuenta')
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  })

  it('un cliente NO ve el panel admin', () => {
    renderApp(<Navbar />, { usuario: usuarioCliente() })
    expect(screen.queryByRole('link', { name: 'Panel admin' })).not.toBeInTheDocument()
  })

  it('un admin sí ve el panel admin', () => {
    renderApp(<Navbar />, { usuario: usuarioAdmin() })
    expect(screen.getByRole('link', { name: 'Panel admin' })).toHaveAttribute('href', '/admin')
  })

  it('cerrar sesión vuelve al estado de invitado', async () => {
    renderApp(<Navbar />, { usuario: usuarioCliente() })
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  })

  it('el botón del carrito refleja las unidades', () => {
    renderApp(<Navbar />, { carrito: [{ ...producto(), cantidad: 2 }, { ...producto({ codigo: 'B' }), cantidad: 3 }] })
    expect(screen.getByRole('link', { name: 'Carrito (5)' })).toHaveAttribute('href', '/carrito')
  })
})
