import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contacto from '../../src/pages/Contacto'
import { renderApp, mockFetch, cuerpoDe } from '../utils'

async function llenar() {
  await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl')
  await userEvent.selectOptions(screen.getByLabelText('Motivo de contacto'), 'Pedido o despacho')
  await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola, ¿dónde está mi pedido?')
}
const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }))

describe('Contacto', () => {
  it('muestra los datos de contacto', () => {
    renderApp(<Contacto />, { ruta: '/contacto' })
    expect(screen.getByRole('link', { name: 'contacto@levelupgamer.cl' })).toHaveAttribute('href', 'mailto:contacto@levelupgamer.cl')
    expect(screen.getByRole('link', { name: '+56 9 1234 5678' })).toHaveAttribute('href', 'tel:+56912345678')
  })

  it('el motivo parte sin seleccionar', () => {
    renderApp(<Contacto />, { ruta: '/contacto' })
    expect(screen.getByLabelText('Motivo de contacto')).toHaveValue('')
  })

  it('envío correcto: manda el payload, confirma y limpia el formulario', async () => {
    const f = mockFetch({ 'POST /api/contacto': { ok: true } })
    renderApp(<Contacto />, { ruta: '/contacto' })
    await llenar()
    await enviar()
    expect(await screen.findByRole('status')).toHaveTextContent('Tu consulta quedó registrada')
    expect(cuerpoDe(f.llamadas[0])).toEqual({
      nombre: 'Ana',
      email: 'ana@correo.cl',
      mensaje: 'Motivo: Pedido o despacho\n\nHola, ¿dónde está mi pedido?',
    })
    expect(screen.getByLabelText('Nombre')).toHaveValue('')
    expect(screen.getByLabelText('Mensaje')).toHaveValue('')
  })

  it('error del servidor: muestra el mensaje y conserva lo escrito', async () => {
    mockFetch({ 'POST /api/contacto': { __status: 400, body: { mensaje: 'Mensaje demasiado corto' } } })
    renderApp(<Contacto />, { ruta: '/contacto' })
    await llenar()
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Mensaje demasiado corto')
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
  })

  it('si el servidor responde 200 sin ok:true, lo trata como error', async () => {
    mockFetch({ 'POST /api/contacto': { algo: 'raro' } })
    renderApp(<Contacto />, { ruta: '/contacto' })
    await llenar()
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('El servidor no confirmó el registro')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('error de red: mensaje del error', async () => {
    mockFetch({ 'POST /api/contacto': new Error('Failed to fetch') })
    renderApp(<Contacto />, { ruta: '/contacto' })
    await llenar()
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch')
  })

  it('un nuevo intento limpia el mensaje de error anterior', async () => {
    let n = 0
    mockFetch({ 'POST /api/contacto': () => (++n === 1 ? { __status: 500, body: { mensaje: 'Falla' } } : { ok: true }) })
    renderApp(<Contacto />, { ruta: '/contacto' })
    await llenar()
    await enviar()
    await screen.findByRole('alert')
    await enviar()
    expect(await screen.findByRole('status')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
