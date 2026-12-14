import { describe, it, expect, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Registro from '../../src/pages/Registro'
import { regiones } from '../../src/data/regiones'
import { renderApp, mockFetch, cuerpoDe, usuarioCliente } from '../utils'

vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => <button>Google</button> }))

async function llenar({ telefono = '912345678', password = 'secreto1', confirmar = 'secreto1' } = {}) {
  await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
  await userEvent.type(screen.getByLabelText('Apellido'), 'Pérez')
  await userEvent.type(screen.getByLabelText('Correo'), 'ana@correo.cl')
  if (telefono) await userEvent.type(screen.getByLabelText('Teléfono'), telefono)
  await userEvent.selectOptions(screen.getByLabelText('Región'), 'Valparaíso')
  await userEvent.selectOptions(screen.getByLabelText('Comuna'), 'Viña del Mar')
  await userEvent.type(screen.getByLabelText('Dirección'), 'Calle 1 #123')
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirmar)
}
const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
const montar = () => renderApp(<Registro />, { ruta: '/registro' })

describe('Registro', () => {
  it('la comuna está deshabilitada hasta elegir región', () => {
    montar()
    expect(screen.getByLabelText('Comuna')).toBeDisabled()
    expect(screen.getByText('Primero elige la región')).toBeInTheDocument()
  })

  it('al elegir región carga sus comunas ordenadas', async () => {
    montar()
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Arica y Parinacota')
    const comuna = screen.getByLabelText('Comuna')
    expect(comuna).toBeEnabled()
    const opciones = within(comuna).getAllByRole('option').slice(1).map((o) => o.textContent)
    expect(opciones).toEqual([...regiones['Arica y Parinacota']].sort((a, b) => a.localeCompare(b, 'es')))
  })

  it('al cambiar de región se reinicia la comuna', async () => {
    montar()
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Valparaíso')
    await userEvent.selectOptions(screen.getByLabelText('Comuna'), 'Viña del Mar')
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Maule')
    expect(screen.getByLabelText('Comuna')).toHaveValue('')
  })

  it('el teléfono solo acepta dígitos y máximo 9', async () => {
    montar()
    const tel = screen.getByLabelText('Teléfono')
    await userEvent.type(tel, '9a1-2 3456789999')
    expect(tel).toHaveValue('912345678')
  })

  it('rechaza teléfonos que no empiezan con 9', async () => {
    mockFetch({})
    montar()
    await llenar({ telefono: '812345678' })
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('El teléfono debe tener 9 dígitos y empezar con 9.')
  })

  it('rechaza teléfonos incompletos', async () => {
    montar()
    await llenar({ telefono: '91234' })
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('9 dígitos')
  })

  it('rechaza contraseñas distintas', async () => {
    const f = mockFetch({})
    montar()
    await llenar({ confirmar: 'otra-cosa' })
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Las contraseñas no coinciden.')
    expect(f).not.toHaveBeenCalled()
  })

  it('rechaza contraseñas de menos de 6 caracteres (validación propia)', async () => {
    const f = mockFetch({})
    montar()
    await llenar({ password: '12345', confirmar: '12345' })
    // el atributo minLength bloquea el submit nativo en navegadores; aquí forzamos el submit del form
    const form = screen.getByRole('button', { name: 'Crear cuenta' }).closest('form')
    form.noValidate = true
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('al menos 6 caracteres')
    expect(f).not.toHaveBeenCalled()
  })

  it('registro correcto: envía +56, no manda "confirmar" y redirige', async () => {
    const f = mockFetch({ 'POST /api/auth/registro': usuarioCliente() })
    montar()
    await llenar()
    await enviar()
    expect(await screen.findByTestId('ubicacion')).toHaveTextContent('/')
    const body = cuerpoDe(f.llamadas[0])
    expect(body).toMatchObject({
      nombre: 'Ana', apellido: 'Pérez', email: 'ana@correo.cl', telefono: '+56912345678',
      region: 'Valparaíso', comuna: 'Viña del Mar', direccion: 'Calle 1 #123', password: 'secreto1',
    })
    expect(body).not.toHaveProperty('confirmar')
  })

  it('si el correo ya existe muestra el mensaje del servidor', async () => {
    mockFetch({ 'POST /api/auth/registro': { __status: 409, body: { mensaje: 'El correo ya está registrado' } } })
    montar()
    await llenar()
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo ya está registrado')
  })

  it('enlaza a login', () => {
    montar()
    expect(screen.getByRole('link', { name: 'Inicia sesión aquí' })).toHaveAttribute('href', '/login')
  })
})
