import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminBlogs from '../../../src/pages/admin/AdminBlogs'
import { renderApp, mockFetch, usuarioAdmin } from '../../utils'

const blogs = () => [
  { id: 1, titulo: 'Primero', resumen: 'r1', etiqueta: 'Guías', autor: 'Ana', creadoEn: '2025-01-01T10:00:00', imagen: null, secciones: [{ id: 1 }] },
  { id: 2, titulo: 'Segundo', resumen: 'r2', etiqueta: 'Noticias', autor: 'Beto', creadoEn: '2025-02-01T10:00:00', imagen: null, secciones: [] },
]

async function montar(rutas = {}) {
  const f = mockFetch({ 'GET /api/blogs': blogs(), ...rutas })
  renderApp(<AdminBlogs />, { ruta: '/admin/blogs', usuario: usuarioAdmin() })
  await screen.findByText('Primero')
  return f
}
const titulos = () => screen.getAllByRole('row').slice(1).map((r) => r.querySelector('.fw-bold')?.textContent).filter(Boolean)

describe('AdminBlogs', () => {
  it('lista las publicaciones, la más nueva primero', async () => {
    await montar()
    expect(titulos()).toEqual(['Segundo', 'Primero'])
    expect(screen.getByText('Mostrando 2 de 2 publicaciones.')).toBeInTheDocument()
    expect(screen.getByText('1 sección(es)')).toBeInTheDocument()
  })

  it('busca por título, autor o resumen', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'beto')
    expect(titulos()).toEqual(['Segundo'])
  })

  it('filtra por categoría usada', async () => {
    await montar()
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Guías')
    expect(titulos()).toEqual(['Primero'])
  })

  it('sin resultados lo indica', async () => {
    await montar()
    await userEvent.type(screen.getByLabelText('Buscar'), 'zzz')
    expect(screen.getByText('No hay publicaciones.')).toBeInTheDocument()
  })

  it('"Ver" enlaza al artículo público', async () => {
    await montar()
    expect(screen.getAllByRole('link', { name: 'Ver' })[0]).toHaveAttribute('href', '/blogs/2')
  })

  it('"+ Nueva publicación" abre el formulario', async () => {
    await montar()
    await userEvent.click(screen.getByRole('button', { name: '+ Nueva publicación' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('eliminar: confirma, llama a la API y quita la fila', async () => {
    const f = await montar({ 'DELETE /api/blogs/2': { __status: 204, body: undefined } })
    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    expect(screen.getByRole('dialog')).toHaveTextContent('Segundo')
    await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
    expect(await screen.findByText('Se eliminó "Segundo".')).toBeInTheDocument()
    expect(titulos()).toEqual(['Primero'])
    expect(f.llamadas.find((l) => l.metodo === 'DELETE').url).toBe('/api/blogs/2')
  })

  it('eliminar con error: lo muestra y cierra el modal', async () => {
    await montar({ 'DELETE /api/blogs/2': { __status: 500, body: { mensaje: 'No se pudo borrar' } } })
    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
    expect(await screen.findByText('No se pudo borrar')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(titulos()).toHaveLength(2)
  })
})
