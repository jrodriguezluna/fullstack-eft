import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminUsuarios from '../../../src/pages/admin/AdminUsuarios'
import { renderApp, mockFetch, usuarioAdmin } from '../../utils'

const lista = () => [
  { id: 99, nombre: 'Root', apellido: 'Admin', email: 'admin@levelup.cl', rol: 'ADMIN', proveedor: 'LOCAL', region: 'Metropolitana de Santiago', comuna: 'Santiago' },
  { id: 2, nombre: 'Carla', apellido: 'Díaz', email: 'carla@correo.cl', rol: 'CLIENTE', proveedor: 'GOOGLE', region: 'Valparaíso', comuna: 'Quilpué' },
  { id: 3, nombre: 'Vicente', apellido: 'Soto', email: 'vicente@correo.cl', rol: 'VENDEDOR', proveedor: 'LOCAL' },
]

async function montar(rutas = {}) {
  const f = mockFetch({ 'GET /api/usuarios': lista(), ...rutas })
  renderApp(<AdminUsuarios />, { ruta: '/admin/usuarios', usuario: usuarioAdmin() })
  await screen.findByText('carla@correo.cl')
  return f
}
const correos = () => screen.getAllByRole('row').slice(1).map((r) => r.textContent.match(/\S+@\S+\.cl/)?.[0]).filter(Boolean)

describe('AdminUsuarios', () => {
  it('lista usuarios y el resumen por rol', async () => {
    await montar()
    expect(correos()).toHaveLength(3)
    expect(screen.getByText(/Mostrando 3 de 3 usuarios · 1 clientes · 1 vendedores · 1 administradores/)).toBeInTheDocument()
  })

  it('marca con "tú" la cuenta propia y no permite eliminarla', async () => {
    await montar()
    const fila = screen.getByText('admin@levelup.cl').closest('tr')
    expect(within(fila).getByText('tú')).toBeInTheDocument()
    expect(within(fila).getByRole('button', { name: 'Eliminar' })).toBeDisabled()
  })

  it('las demás cuentas sí se pueden eliminar', async () => {
    await montar()
    const fila = screen.getByText('carla@correo.cl').closest('tr')
    expect(within(fila).getByRole('button', { name: 'Eliminar' })).toBeEnabled()
  })

  it('filtra por rol', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'VENDEDOR')
    expect(correos()).toEqual(['vicente@correo.cl'])
  })

  it('filtra por tipo de cuenta (sin proveedor cuenta como LOCAL)', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Cuenta'), 'GOOGLE')
    expect(correos()).toEqual(['carla@correo.cl'])
    await userEvent.selectOptions(screen.getByLabelText('Cuenta'), 'LOCAL')
    expect(correos()).toHaveLength(2)
  })

  it('filtra por región', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Región'), 'Valparaíso')
    expect(correos()).toEqual(['carla@correo.cl'])
  })

  it('busca por nombre, correo o comuna', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'quilpué')
    expect(correos()).toEqual(['carla@correo.cl'])
  })

  it('sin resultados lo indica', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'zzz')
    expect(screen.getByText('No hay usuarios con esos filtros.')).toBeInTheDocument()
  })

  it('"Ver detalle" abre el modal del usuario', async () => {
    await montar()
    const fila = screen.getByText('carla@correo.cl').closest('tr')
    await userEvent.click(within(fila).getByRole('button', { name: 'Ver detalle' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  describe('eliminar', () => {
    const pedirEliminar = async () => {
      const fila = screen.getByText('carla@correo.cl').closest('tr')
      await userEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }))
    }

    it('confirma y quita al usuario de la lista', async () => {
      const f = await montar({ 'DELETE /api/usuarios/2': { __status: 204, body: undefined } })
      await pedirEliminar()
      expect(screen.getByRole('dialog')).toHaveTextContent('carla@correo.cl')
      await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
      expect(await screen.findByText('Se eliminó la cuenta de Carla Díaz.')).toBeInTheDocument()
      expect(screen.queryByText('carla@correo.cl')).not.toBeInTheDocument()
      expect(f.llamadas.find((l) => l.metodo === 'DELETE').url).toBe('/api/usuarios/2')
    })

    it('si tiene pedidos el backend lo rechaza y el error aparece en el modal', async () => {
      await montar({ 'DELETE /api/usuarios/2': { __status: 409, body: { mensaje: 'La cuenta tiene pedidos' } } })
      await pedirEliminar()
      await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
      expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent('La cuenta tiene pedidos')
      expect(screen.getByText('carla@correo.cl')).toBeInTheDocument()
    })
  })
})
