import { Link, useParams } from 'react-router-dom'
import { useBlog, useBlogs, fechaLarga, parrafos } from '../data/blogs'
import ImagenBlog from '../components/ImagenBlog'

const Texto = ({ children }) => parrafos(children).map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{p}</p>)

export default function BlogDetalle() {
  const { id } = useParams()
  const { blog, cargando } = useBlog(id)
  const { blogs } = useBlogs()

  if (cargando) return <p>Cargando artículo…</p>
  if (!blog) {
    return (
      <>
        <p>Artículo no encontrado.</p>
        <Link to="/blogs">Volver al blog</Link>
      </>
    )
  }

  const otros = blogs.filter((b) => b.id !== blog.id).slice(0, 3)
  const editado = blog.actualizadoEn && new Date(blog.actualizadoEn) - new Date(blog.creadoEn) > 60000

  return (
    <article className="blog-articulo mx-auto">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/blogs">Blog</Link></li>
          <li className="breadcrumb-item">{blog.etiqueta}</li>
          <li className="breadcrumb-item active" aria-current="page">{blog.titulo}</li>
        </ol>
      </nav>

      <span className="badge blog-etiqueta">{blog.etiqueta}</span>
      <h1 className="mt-2">{blog.titulo}</h1>
      <p className="text-muted">
        Por {blog.autor} · {fechaLarga(blog.creadoEn)}{editado && <> · Actualizado el {fechaLarga(blog.actualizadoEn)}</>}
      </p>

      <ImagenBlog blog={blog} className="blog-portada" />

      <p className="lead mt-4" style={{ whiteSpace: 'pre-line' }}>{blog.introduccion}</p>

      {blog.secciones.map((s) => (
        <section key={s.id} className="mt-4">
          <h2 className="h4">{s.titulo}</h2>
          <Texto>{s.texto}</Texto>
        </section>
      ))}

      {blog.consejo && (
        <aside className="blog-consejo mt-4">
          <strong>💡 Consejo</strong>
          <p className="m-0 mt-1" style={{ whiteSpace: 'pre-line' }}>{blog.consejo}</p>
        </aside>
      )}

      <div className="d-flex gap-2 mt-4">
        <Link className="btn btn-outline-secondary" to="/blogs">← Volver al blog</Link>
        <Link className="btn btn-gamer" to="/productos">Ver productos</Link>
      </div>

      {otros.length > 0 && (
        <section className="mt-5">
          <h2 className="h5 mb-3">Sigue leyendo</h2>
          <div className="row g-3">
            {otros.map((b) => (
              <div className="col-md-4" key={b.id}>
                <article className="blog-tarjeta">
                  <Link to={`/blogs/${b.id}`} tabIndex={-1} aria-hidden="true"><ImagenBlog blog={b} /></Link>
                  <div className="blog-tarjeta-cuerpo">
                    <span className="badge blog-etiqueta">{b.etiqueta}</span>
                    <h3 className="h6 mt-2 m-0"><Link to={`/blogs/${b.id}`}>{b.titulo}</Link></h3>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
