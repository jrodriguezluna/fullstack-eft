import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ImagenBlog from '../../src/components/ImagenBlog'

const blog = { titulo: 'Título', etiqueta: 'Guías', imagen: '/u/a.png', textoAlternativo: 'Alt personalizado' }

describe('ImagenBlog', () => {
  it('muestra la imagen con su texto alternativo', () => {
    render(<ImagenBlog blog={blog} />)
    expect(screen.getByAltText('Alt personalizado')).toHaveAttribute('src', '/u/a.png')
  })

  it('usa el título como alt si no hay texto alternativo', () => {
    render(<ImagenBlog blog={{ ...blog, textoAlternativo: '' }} />)
    expect(screen.getByAltText('Título')).toBeInTheDocument()
  })

  it('sin imagen muestra el bloque con la etiqueta', () => {
    render(<ImagenBlog blog={{ ...blog, imagen: null }} />)
    const bloque = screen.getByRole('img', { name: 'Alt personalizado' })
    expect(bloque).toHaveTextContent('Guías')
    expect(bloque.tagName).toBe('DIV')
  })

  it('si la imagen falla cae al bloque con etiqueta', () => {
    render(<ImagenBlog blog={blog} />)
    fireEvent.error(screen.getByAltText('Alt personalizado'))
    expect(screen.getByRole('img')).toHaveTextContent('Guías')
    expect(document.querySelector('img')).toBeNull()
  })

  it('aplica la clase extra', () => {
    render(<ImagenBlog blog={blog} className="portada" />)
    expect(screen.getByAltText('Alt personalizado')).toHaveClass('portada')
  })
})
