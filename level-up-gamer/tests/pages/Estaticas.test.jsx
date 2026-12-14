import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import Nosotros from '../../src/pages/Nosotros'
import EnConstruccion from '../../src/pages/EnConstruccion'
import { renderApp } from '../utils'

describe('Nosotros', () => {
  it('renderiza las secciones principales', () => {
    renderApp(<Nosotros />, { ruta: '/nosotros' })
    expect(screen.getByRole('heading', { level: 1, name: 'Hechos para gamers, por gamers' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nuestra misión' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nuestra visión' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '¿Listo para subir de nivel?' })).toBeInTheDocument()
  })
})

describe('EnConstruccion', () => {
  it('muestra el título recibido', () => {
    renderApp(<EnConstruccion titulo="Página no encontrada" />)
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    expect(screen.getByText('Vista pendiente')).toBeInTheDocument()
  })
})
