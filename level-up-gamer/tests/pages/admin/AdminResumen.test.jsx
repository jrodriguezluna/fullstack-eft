import { describe, it, expect } from 'vitest'
import { screen, within } from '@testing-library/react'
import AdminResumen from '../../../src/pages/admin/AdminResumen'
import { renderApp, mockFetch, usuarioAdmin, producto, normalizar } from '../../utils'

const productos = [
  producto({ codigo: 'A', nombre: 'Agotado', stock: 0, precio: 1000, categoria: 'Juegos' }),
  producto({ codigo: 'B', nombre: 'Casi sin stock', stock: 3, precio: 2000, categoria: 'Juegos' }),
  producto({ codigo: 'C', nombre: 'Normal', stock: 10, precio: 5000, categoria: 'Consolas' }),
]
const usuarios = [
  { id: 1, rol: 'CLIENTE' }, { id: 2, rol: 'CLIENTE', proveedor: 'GOOGLE' },
  { id: 3, rol: 'VENDEDOR' }, { id: 4, rol: 'ADMIN' },
]
const pedidos = [
  { id: 1, fecha: '2025-01-01T10:00:00', total: 10000, items: [{ codigo: 'C', nombre: 'Normal', cantidad: 2, precioUnit: 5000 }] },
  { id: 2, fecha: '2025-02-01T10:00:00', total: 20000, items: [{ codigo: 'B', nombre: 'Casi sin stock', cantidad: 1, precioUnit: 2000 }, { codigo: 'C', nombre: 'Normal', cantidad: 3, precioUnit: 5000 }] },
]

const montar = (datos = {}) => {
  mockFetch({
    'GET /api/productos': datos.productos ?? productos,
    'GET /api/usuarios': datos.usuarios ?? usuarios,
    'GET /api/pedidos': datos.pedidos ?? pedidos,
  })
  return renderApp(<AdminResumen />, { ruta: '/admin', usuario: usuarioAdmin() })
}
const kpi = (etiqueta) => screen.getByText(etiqueta).closest('.kpi')

describe('AdminResumen', () => {
  it('muestra cargando y luego los KPIs', async () => {
    montar()
    expect(screen.getByText('Cargando resumen…')).toBeInTheDocument()
    await screen.findByText('Ventas totales')
  })

  it('ventas totales = suma de pedidos y ticket promedio', async () => {
    montar()
    await screen.findByText('Ventas totales')
    const k = normalizar(kpi('Ventas totales').textContent)
    expect(k).toContain('$30.000')
    expect(k).toContain('2 pedidos')
    expect(k).toContain('ticket promedio $15.000')
  })

  it('cuenta usuarios por rol', async () => {
    montar()
    await screen.findByText('Usuarios')
    const k = kpi('Usuarios')
    expect(k).toHaveTextContent('4')
    expect(k).toHaveTextContent('2 clientes · 1 vendedores · 1 admins')
  })

  it('valoriza el inventario (precio × stock)', async () => {
    montar()
    await screen.findByText('Productos')
    // 1000*0 + 2000*3 + 5000*10 = 56.000
    expect(normalizar(kpi('Productos').textContent)).toContain('$56.000')
  })

  it('cuenta alertas de stock: agotados y bajos', async () => {
    montar()
    await screen.findByText('Alertas de stock')
    const k = kpi('Alertas de stock')
    expect(k).toHaveTextContent('2')
    expect(k).toHaveTextContent('1 agotados · 1 con stock bajo (≤ 5)')
  })

  it('lista productos que requieren atención, el más crítico primero', async () => {
    montar()
    const panel = (await screen.findByText('Productos que requieren atención')).closest('section')
    const filas = within(panel).getAllByRole('row').slice(1).map((r) => r.textContent)
    expect(filas[0]).toContain('Agotado')
    expect(filas[1]).toContain('Casi sin stock')
    expect(within(panel).queryByText('Normal')).not.toBeInTheDocument()
  })

  it('con inventario sano lo indica', async () => {
    montar({ productos: [productos[2]] })
    expect(await screen.findByText(/Todo el inventario está en orden/)).toBeInTheDocument()
  })

  it('ranking de más vendidos por unidades', async () => {
    montar()
    const panel = (await screen.findByText('Más vendidos')).closest('section')
    expect(panel.textContent.indexOf('Normal')).toBeLessThan(panel.textContent.indexOf('Casi sin stock'))
    expect(panel).toHaveTextContent('5') // 2 + 3 unidades de "Normal"
  })

  it('sin pedidos ni datos no rompe (ticket 0)', async () => {
    montar({ productos: [], usuarios: [], pedidos: [] })
    await screen.findByText('Ventas totales')
    expect(normalizar(kpi('Ventas totales').textContent)).toContain('ticket promedio $0')
  })

  it('si falla alguna API muestra el error', async () => {
    mockFetch({
      'GET /api/productos': { __status: 500, body: { mensaje: 'Error interno' } },
      'GET /api/usuarios': [], 'GET /api/pedidos': [],
    })
    renderApp(<AdminResumen />, { ruta: '/admin', usuario: usuarioAdmin() })
    expect(await screen.findByText('Error interno')).toBeInTheDocument()
  })
})
