import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from '../../../src/pages/admin/Modal'

describe('Modal', () => {
  it('muestra título, contenido y pie', () => {
    render(<Modal titulo="Mi modal" onClose={() => {}} pie={<button>Aceptar</button>}>Contenido</Modal>)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mi modal' })).toBeInTheDocument()
    expect(screen.getByText('Contenido')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeInTheDocument()
  })

  it('sin pie no renderiza el footer', () => {
    const { container } = render(<Modal titulo="T" onClose={() => {}}>x</Modal>)
    expect(container.querySelector('.modal-footer')).toBeNull()
  })

  it('el botón Cerrar llama a onClose', async () => {
    const onClose = vi.fn()
    render(<Modal titulo="T" onClose={onClose}>x</Modal>)
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Escape cierra el modal', () => {
    const onClose = vi.fn()
    render(<Modal titulo="T" onClose={onClose}>x</Modal>)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('otras teclas no cierran', () => {
    const onClose = vi.fn()
    render(<Modal titulo="T" onClose={onClose}>x</Modal>)
    fireEvent.keyDown(document, { key: 'Enter' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('clic en el fondo cierra, clic dentro no', () => {
    const onClose = vi.fn()
    render(<Modal titulo="T" onClose={onClose}>contenido</Modal>)
    fireEvent.mouseDown(screen.getByText('contenido'))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.mouseDown(screen.getByRole('dialog'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('bloquea el scroll del body mientras está abierto y lo libera al cerrar', () => {
    const { unmount } = render(<Modal titulo="T" onClose={() => {}}>x</Modal>)
    expect(document.body).toHaveClass('modal-open')
    unmount()
    expect(document.body).not.toHaveClass('modal-open')
  })

  it('aplica el ancho indicado', () => {
    const { container } = render(<Modal titulo="T" ancho="modal-sm" onClose={() => {}}>x</Modal>)
    expect(container.querySelector('.modal-dialog')).toHaveClass('modal-sm')
  })
})
