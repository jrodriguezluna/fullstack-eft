import { useState } from 'react'

// Imagen de portada; si no hay (o falla) muestra un bloque con la etiqueta
export default function ImagenBlog({ blog, className = '' }) {
  const [falla, setFalla] = useState(false)
  if (!blog.imagen || falla) {
    return <div className={`blog-sin-imagen ${className}`} role="img" aria-label={blog.textoAlternativo || blog.titulo}><span>{blog.etiqueta}</span></div>
  }
  return <img className={`blog-imagen ${className}`} src={blog.imagen} alt={blog.textoAlternativo || blog.titulo} onError={() => setFalla(true)} />
}
