import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ListaProductos from '../../src/components/ListaProductos'
import { useCarrito } from '../../src/context/CarritoContext'
import { renderApp, producto, normalizar } from '../utils'

const Contador = () => <span data-testid="unidades">{useCarrito().unidades}</span>

describe('ListaProductos', () => {
  const lista = [producto(), producto({ codigo: 'AC001', nombre: 'Mouse', precio: 15990 })]

  it('muestra nombre y precio de cada producto', () => {
    renderApp(<ListaProductos productos={lista} />)
    expect(screen.getByRole('link', { name: 'Catan' })).toHaveAttribute('href', '/productos/JU001')
    expect(screen.getByRole('link', { name: 'Mouse' })).toHaveAttribute('href', '/productos/AC001')
    expect(normalizar(document.body.textContent)).toContain('$29.990')
    expect(normalizar(document.body.textContent)).toContain('$15.990')
  })

  it('el botón Añadir agrega al carrito', async () => {
    renderApp(<><ListaProductos productos={lista} /><Contador /></>)
    const botones = screen.getAllByRole('button', { name: 'Añadir' })
    await userEvent.click(botones[0])
    await userEvent.click(botones[0])
    await userEvent.click(botones[1])
    expect(screen.getByTestId('unidades')).toHaveTextContent('3')
  })

  it('no rompe con lista vacía', () => {
    renderApp(<ListaProductos productos={[]} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
