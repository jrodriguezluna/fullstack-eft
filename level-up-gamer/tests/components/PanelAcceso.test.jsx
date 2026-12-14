import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PanelAcceso from '../../src/components/PanelAcceso'

describe('PanelAcceso', () => {
  it('muestra el título recibido y los beneficios', () => {
    render(<PanelAcceso titulo="Bienvenido" />)
    expect(screen.getByRole('heading', { name: 'Bienvenido' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Seguimiento de tus pedidos')).toBeInTheDocument()
  })
})
