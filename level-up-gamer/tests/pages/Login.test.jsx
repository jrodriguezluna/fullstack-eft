import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Login from '../../src/pages/Login'
import { renderApp, mockFetch, cuerpoDe, usuarioCliente } from '../utils'

vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => <button>Google</button> }))

const llenar = async (email = 'ana@correo.cl', pass = 'secreto') => {
  await userEvent.type(screen.getByLabelText('Correo'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), pass)
}

describe('Login', () => {
  it('muestra el formulario y el enlace a registro', () => {
    renderApp(<Login />, { ruta: '/login' })
    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Regístrate aquí' })).toHaveAttribute('href', '/registro')
  })

  it('sin Google configurado explica cómo activarlo', () => {
    renderApp(<Login />, { ruta: '/login' })
    expect(screen.getByText(/VITE_GOOGLE_CLIENT_ID/)).toBeInTheDocument()
  })

  it('login correcto: envía credenciales, guarda sesión y va al inicio', async () => {
    const f = mockFetch({ 'POST /api/auth/login': usuarioCliente() })
    renderApp(<Login />, { ruta: '/login' })
    await llenar()
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByTestId('ubicacion')).toHaveTextContent('/')
    expect(cuerpoDe(f.llamadas[0])).toEqual({ email: 'ana@correo.cl', password: 'secreto' })
    expect(JSON.parse(localStorage.getItem('usuario')).token).toBe('tok-cliente')
  })

  it('vuelve a la página de origen indicada en el estado (p.ej. /carrito)', async () => {
    mockFetch({ 'POST /api/auth/login': usuarioCliente() })
    renderApp(<Login />, { ruta: '/login', estado: { desde: '/carrito' } })
    await llenar()
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByTestId('ubicacion')).toHaveTextContent('/carrito')
  })

  it('credenciales inválidas: muestra el error y no navega', async () => {
    mockFetch({ 'POST /api/auth/login': { __status: 401, body: { mensaje: 'Correo o contraseña incorrectos' } } })
    renderApp(<Login />, { ruta: '/login' })
    await llenar('x@x.cl', 'mala')
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos')
    expect(screen.queryByTestId('ubicacion')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled()
  })

  it('deshabilita el botón mientras envía', async () => {
    let liberar
    mockFetch({ 'POST /api/auth/login': () => new Promise((r) => { liberar = () => r(usuarioCliente()) }) })
    renderApp(<Login />, { ruta: '/login' })
    await llenar()
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByRole('button', { name: 'Entrando…' })).toBeDisabled()
    liberar()
    await screen.findByTestId('ubicacion')
  })
})
