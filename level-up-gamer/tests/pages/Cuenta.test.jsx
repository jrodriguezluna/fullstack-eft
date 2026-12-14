import { describe, it, expect } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Cuenta from '../../src/pages/Cuenta'
import { renderApp, mockFetch, cuerpoDe, usuarioCliente, normalizar } from '../utils'

const montar = (usuario = usuarioCliente(), opts = {}) => renderApp(<Cuenta />, { ruta: '/cuenta', usuario, ...opts })
const ir = (nombre) => userEvent.click(screen.getByRole('button', { name: nombre }))

describe('Cuenta', () => {
  it('sin sesión redirige a login', () => {
    renderApp(<Cuenta />, { ruta: '/cuenta' })
    expect(screen.getByTestId('ubicacion')).toHaveTextContent('/login')
  })

  it('muestra el nombre y correo del usuario', () => {
    montar()
    expect(screen.getByRole('heading', { name: 'Mi cuenta' })).toBeInTheDocument()
    expect(screen.getByText(/Ana Pérez Pérez · ana@correo.cl/)).toBeInTheDocument()
  })

  describe('Mis datos', () => {
    it('precarga el formulario (teléfono sin +56)', () => {
      montar()
      expect(screen.getByLabelText('Nombre')).toHaveValue('Ana Pérez')
      expect(screen.getByLabelText('Teléfono')).toHaveValue('912345678')
      expect(screen.getByLabelText('Región')).toHaveValue('Valparaíso')
      expect(screen.getByLabelText('Comuna')).toHaveValue('Viña del Mar')
    })

    it('guardar y descartar están deshabilitados sin cambios', () => {
      montar()
      expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Descartar' })).toBeDisabled()
    })

    it('al editar se habilitan; "Descartar" restaura los valores', async () => {
      montar()
      await userEvent.type(screen.getByLabelText('Dirección'), ' extra')
      expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeEnabled()
      await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
      expect(screen.getByLabelText('Dirección')).toHaveValue('Calle 1 #123')
    })

    it('avisa si faltan teléfono y dirección', () => {
      montar(usuarioCliente({ direccion: '' }))
      expect(screen.getByText(/Completa tu teléfono y dirección/)).toBeInTheDocument()
    })

    it('una cuenta de Google no puede cambiar el correo', () => {
      montar(usuarioCliente({ proveedor: 'GOOGLE' }))
      expect(screen.getByLabelText('Correo')).toBeDisabled()
      expect(screen.getByText(/usa Google/)).toBeInTheDocument()
    })

    it('valida el teléfono antes de guardar', async () => {
      const f = mockFetch({})
      montar()
      const tel = screen.getByLabelText('Teléfono')
      await userEvent.clear(tel)
      await userEvent.type(tel, '12345')
      await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
      expect(screen.getByRole('status')).toHaveTextContent('El teléfono debe tener 9 dígitos')
      expect(f).not.toHaveBeenCalled()
    })

    it('guarda con PUT, actualiza la sesión y confirma', async () => {
      const f = mockFetch({ 'PUT /api/usuarios/1': (o) => ({ ...usuarioCliente(), ...JSON.parse(o.body) }) })
      montar()
      const dir = screen.getByLabelText('Dirección')
      await userEvent.clear(dir)
      await userEvent.type(dir, 'Nueva 456')
      await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
      expect(await screen.findByText('Tus datos se guardaron correctamente.')).toBeInTheDocument()
      const body = cuerpoDe(f.llamadas[0])
      expect(body).toMatchObject({ direccion: 'Nueva 456', telefono: '+56912345678', email: 'ana@correo.cl' })
      expect(f.llamadas[0].opciones.headers.Authorization).toBe('Bearer tok-cliente')
      await waitFor(() => expect(JSON.parse(localStorage.getItem('usuario')).direccion).toBe('Nueva 456'))
      expect(JSON.parse(localStorage.getItem('usuario')).token).toBe('tok-cliente')
    })

    it('muestra el error del servidor al guardar', async () => {
      mockFetch({ 'PUT /api/usuarios/1': { __status: 400, body: { mensaje: 'Correo ya en uso' } } })
      montar()
      await userEvent.type(screen.getByLabelText('Dirección'), 'x')
      await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
      expect(await screen.findByText('Correo ya en uso')).toBeInTheDocument()
    })
  })

  describe('Contraseña', () => {
    const abrir = async (usuario) => {
      montar(usuario)
      await ir('Contraseña')
    }
    const campos = () => [screen.getByLabelText('Nueva contraseña'), screen.getByLabelText('Confirmar contraseña')]
    const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

    it('exige tener los datos personales completos', async () => {
      await abrir(usuarioCliente({ direccion: '' }))
      const [a, b] = campos()
      await userEvent.type(a, 'nuevaclave')
      await userEvent.type(b, 'nuevaclave')
      await enviar()
      expect(screen.getByRole('status')).toHaveTextContent('Completa tus datos personales')
    })

    it('valida que coincidan', async () => {
      await abrir()
      const [a, b] = campos()
      await userEvent.type(a, 'nuevaclave')
      await userEvent.type(b, 'otraclave')
      await enviar()
      expect(screen.getByRole('status')).toHaveTextContent('Las contraseñas no coinciden.')
    })

    it('cambia la contraseña y limpia los campos', async () => {
      const f = mockFetch({ 'PUT /api/usuarios/1': usuarioCliente() })
      await abrir()
      const [a, b] = campos()
      await userEvent.type(a, 'nuevaclave')
      await userEvent.type(b, 'nuevaclave')
      await enviar()
      expect(await screen.findByText('Tu contraseña se actualizó.')).toBeInTheDocument()
      expect(cuerpoDe(f.llamadas[0]).password).toBe('nuevaclave')
      expect(a).toHaveValue('')
    })

    it('explica la opción para cuentas de Google', async () => {
      await abrir(usuarioCliente({ proveedor: 'GOOGLE' }))
      expect(screen.getByText(/entra con Google/)).toBeInTheDocument()
    })
  })

  describe('Mis pedidos', () => {
    const pedidos = [
      { id: 1, fecha: '2025-01-10T10:00:00', total: 10000, items: [{ codigo: 'A', nombre: 'Viejo', cantidad: 1, precioUnit: 10000 }] },
      { id: 2, fecha: '2025-03-10T10:00:00', total: 50000, items: [{ codigo: 'B', nombre: 'Nuevo', cantidad: 2, precioUnit: 25000 }] },
    ]

    it('lista los pedidos del más reciente al más antiguo con el total comprado', async () => {
      mockFetch({ 'GET /api/pedidos': pedidos })
      montar()
      await ir('Mis pedidos')
      expect(await screen.findByText(/2 pedido\(s\)/)).toBeInTheDocument()
      expect(normalizar(document.body.textContent)).toContain('$60.000')
      const ids = screen.getAllByText(/Pedido #\d/).map((e) => e.textContent)
      expect(ids).toEqual(['Pedido #2', 'Pedido #1'])
      expect(screen.getByRole('link', { name: 'Nuevo' })).toHaveAttribute('href', '/productos/B')
    })

    it('sin pedidos invita a comprar', async () => {
      mockFetch({ 'GET /api/pedidos': [] })
      montar()
      await ir('Mis pedidos')
      expect(await screen.findByText(/Aún no tienes pedidos/)).toBeInTheDocument()
    })

    it('muestra el error de la API', async () => {
      mockFetch({ 'GET /api/pedidos': { __status: 500, body: { mensaje: 'Se cayó' } } })
      montar()
      await ir('Mis pedidos')
      expect(await screen.findByText('Se cayó')).toBeInTheDocument()
    })
  })
})
