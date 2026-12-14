import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import Footer from '../../src/components/Footer'
import { renderApp } from '../utils'

describe('Footer', () => {
  it('incluye los enlaces de navegación y cuenta', () => {
    renderApp(<Footer />)
    const rutas = { Productos: '/productos', Nosotros: '/nosotros', Blogs: '/blogs', Contacto: '/contacto',
      'Iniciar sesión': '/login', Registrarse: '/registro', 'Mi carrito': '/carrito' }
    for (const [texto, href] of Object.entries(rutas)) {
      expect(screen.getByRole('link', { name: texto })).toHaveAttribute('href', href)
    }
  })

  it('muestra los datos de contacto y el año actual', () => {
    renderApp(<Footer />)
    expect(screen.getByText(/contacto@levelupgamer\.cl/)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument()
  })
})
