import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Filtros, { filtrosIniciales } from '../../src/components/Filtros'

const montar = (filtros = filtrosIniciales) => {
  const setFiltros = vi.fn()
  render(<Filtros filtros={filtros} setFiltros={setFiltros} categorias={['Consolas', 'Juegos']} />)
  return setFiltros
}

describe('Filtros', () => {
  it('muestra una opción por categoría más "Todas"', () => {
    montar()
    const opciones = screen.getAllByRole('option').map((o) => o.textContent)
    expect(opciones).toEqual(expect.arrayContaining(['Todas', 'Consolas', 'Juegos']))
  })

  it('notifica el texto buscado conservando el resto de filtros', async () => {
    const set = montar({ ...filtrosIniciales, categoria: 'Juegos' })
    await userEvent.type(screen.getByLabelText('Buscar'), 'a')
    expect(set).toHaveBeenLastCalledWith({ ...filtrosIniciales, categoria: 'Juegos', texto: 'a' })
  })

  it('notifica el cambio de categoría', async () => {
    const set = montar()
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Consolas')
    expect(set).toHaveBeenLastCalledWith({ ...filtrosIniciales, categoria: 'Consolas' })
  })

  it('notifica el orden', async () => {
    const set = montar()
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'desc')
    expect(set).toHaveBeenLastCalledWith({ ...filtrosIniciales, orden: 'desc' })
  })

  it('"Limpiar filtros" restablece los valores iniciales', async () => {
    const set = montar({ texto: 'x', categoria: 'Juegos', maximo: '100', orden: 'asc' })
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(set).toHaveBeenCalledWith(filtrosIniciales)
  })
})
