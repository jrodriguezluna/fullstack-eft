import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBlogs, fechaLarga } from '../data/blogs'
import ImagenBlog from '../components/ImagenBlog'

function Tarjeta({ blog }) {
  return (
    <article className="blog-tarjeta">
      <Link to={`/blogs/${blog.id}`} tabIndex={-1} aria-hidden="true"><ImagenBlog blog={blog} /></Link>
      <div className="blog-tarjeta-cuerpo">
        <span className="badge blog-etiqueta">{blog.etiqueta}</span>
        <h2 className="h5 mt-2"><Link to={`/blogs/${blog.id}`}>{blog.titulo}</Link></h2>
        <p className="text-muted">{blog.resumen}</p>
        <small className="text-muted mt-auto">{blog.autor} · {fechaLarga(blog.creadoEn)}</small>
      </div>
    </article>
  )
}

export default function Blogs() {
  const { blogs, cargando, error } = useBlogs()
  const [etiqueta, setEtiqueta] = useState('')
  const [texto, setTexto] = useState('')

  const etiquetas = useMemo(() => [...new Set(blogs.map((b) => b.etiqueta))].sort((a, b) => a.localeCompare(b, 'es')), [blogs])
  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase()
    return blogs.filter((b) => (!etiqueta || b.etiqueta === etiqueta) && (!t || `${b.titulo} ${b.resumen}`.toLowerCase().includes(t)))
  }, [blogs, etiqueta, texto])

  const hayFiltros = etiqueta || texto.trim()
  const [destacado, ...resto] = visibles

  return (
    <>
      <header className="mb-4">
        <h1 className="mb-1">Blog</h1>
        <p className="text-muted m-0">Noticias, lanzamientos, guías y consejos de Level-Up Gamer.</p>
      </header>

      {cargando && <p>Cargando artículos…</p>}
      {error && <div className="alert alert-danger">No se pudieron cargar los artículos ({error}). ¿Está corriendo el backend?</div>}

      {!cargando && !error && blogs.length === 0 && <p>Aún no hay publicaciones. ¡Vuelve pronto!</p>}

      {blogs.length > 0 && (
        <>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-4">
            <div className="d-flex flex-wrap gap-2 me-auto">
              <button type="button" className={`blog-chip ${!etiqueta ? 'activo' : ''}`} onClick={() => setEtiqueta('')}>Todos</button>
              {etiquetas.map((e) => (
                <button key={e} type="button" className={`blog-chip ${etiqueta === e ? 'activo' : ''}`} onClick={() => setEtiqueta(e)}>{e}</button>
              ))}
            </div>
            <input type="search" className="form-control w-auto" placeholder="Buscar artículos" aria-label="Buscar artículos"
              value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>

          {visibles.length === 0 && <p>No hay artículos con ese filtro.</p>}

          {destacado && !hayFiltros && (
            <article className="blog-destacado mb-4">
              <div className="row g-0">
                <div className="col-lg-6"><Link to={`/blogs/${destacado.id}`} tabIndex={-1} aria-hidden="true"><ImagenBlog blog={destacado} /></Link></div>
                <div className="col-lg-6 p-4 d-flex flex-column justify-content-center">
                  <span className="badge blog-etiqueta align-self-start">{destacado.etiqueta} · Lo último</span>
                  <h2 className="mt-2"><Link to={`/blogs/${destacado.id}`}>{destacado.titulo}</Link></h2>
                  <p>{destacado.resumen}</p>
                  <small className="text-muted mb-3">{destacado.autor} · {fechaLarga(destacado.creadoEn)}</small>
                  <Link className="btn btn-gamer align-self-start" to={`/blogs/${destacado.id}`}>Leer artículo</Link>
                </div>
              </div>
            </article>
          )}

          <div className="row g-3">
            {(hayFiltros ? visibles : resto).map((b) => (
              <div className="col-md-6 col-lg-4" key={b.id}><Tarjeta blog={b} /></div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
