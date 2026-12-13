import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { fechaLarga } from '../../data/blogs'
import ImagenBlog from '../../components/ImagenBlog'
import Modal from './Modal'


const ETIQUETAS_SUGERIDAS = ['Noticias', 'Lanzamientos', 'Ofertas', 'Guías', 'Consejos', 'Comunidad', 'Eventos']
const nuevaSeccion = () => ({ titulo: '', texto: '' })

function Contador({ valor, max }) {
  return <span className={`form-text float-end ${valor.length > max * 0.95 ? 'text-danger' : ''}`}>{valor.length}/{max}</span>
}

function FormBlog({ blog, etiquetas, onCerrar, onGuardado }) {
  const api = useApi()
  const { usuario } = useAuth()
  const editando = Boolean(blog)
  const [form, setForm] = useState(() => ({
    etiqueta: blog?.etiqueta ?? '',
    titulo: blog?.titulo ?? '',
    resumen: blog?.resumen ?? '',
    autor: blog?.autor ?? usuario?.nombre ?? '',
    imagen: blog?.imagen ?? '',
    textoAlternativo: blog?.textoAlternativo ?? '',
    introduccion: blog?.introduccion ?? '',
    consejo: blog?.consejo ?? '',
    secciones: blog ? blog.secciones.map((s) => ({ titulo: s.titulo, texto: s.texto })) : [nuevaSeccion()],
  }))
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [subiendo, setSubiendo] = useState(false)

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const cambiarSeccion = (i, campo, valor) =>
    setForm({ ...form, secciones: form.secciones.map((s, j) => (j === i ? { ...s, [campo]: valor } : s)) })
  const mover = (i, d) => {
    const lista = [...form.secciones]
    ;[lista[i], lista[i + d]] = [lista[i + d], lista[i]]
    setForm({ ...form, secciones: lista })
  }
  const quitar = (i) => setForm({ ...form, secciones: form.secciones.filter((_, j) => j !== i) })

  const subirImagen = async (e) => {
    const archivo = e.target.files[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) return setError('El archivo debe ser una imagen (JPG, PNG, WEBP o GIF).')
    if (archivo.size > 5 * 1024 * 1024) return setError('La imagen no puede superar los 5 MB.')
    setError('')
    setSubiendo(true)
    try {
      const fd = new FormData()
      fd.append('archivo', archivo)
      const { url } = await api('/api/blogs/imagen', { method: 'POST', formData: fd })
      setForm((f) => ({ ...f, imagen: url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSubiendo(false)
    }
  }

  const guardar = async (e) => {
    e.preventDefault()
    setError('')
    const imagen = form.imagen.trim()
    if (imagen && !/^(https?:\/\/\S+|\/\S*)$/.test(imagen)) return setError('La imagen debe ser un link (https://…) o una ruta que empiece con /.')
    if (form.secciones.length === 0) return setError('Agrega al menos una sección.')
    if (form.secciones.some((s) => !s.titulo.trim() || !s.texto.trim())) return setError('Todas las secciones necesitan título y texto.')

    const datos = {
      etiqueta: form.etiqueta.trim(),
      titulo: form.titulo.trim(),
      resumen: form.resumen.trim(),
      autor: form.autor.trim(),
      imagen: imagen || null,
      textoAlternativo: form.textoAlternativo.trim() || null,
      introduccion: form.introduccion.trim(),
      consejo: form.consejo.trim() || null,
      secciones: form.secciones.map((s) => ({ titulo: s.titulo.trim(), texto: s.texto.trim() })),
    }

    setGuardando(true)
    try {
      const guardado = editando
        ? await api(`/api/blogs/${blog.id}`, { method: 'PUT', body: datos })
        : await api('/api/blogs', { method: 'POST', body: datos })
      onGuardado(guardado, editando)
    } catch (err) {
      setError(err.message)
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={editando ? 'Editar publicación' : 'Nueva publicación'} ancho="modal-xl" onClose={onCerrar}
      pie={<>
        <button type="button" className="btn btn-outline-secondary" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="form-blog" className="btn btn-gamer" disabled={guardando || subiendo}>
          {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Publicar'}
        </button>
      </>}>
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

      <form id="form-blog" onSubmit={guardar} className="row g-3">
        <div className="col-md-4">
          <label className="form-label" htmlFor="b-etiqueta">Categoría</label>
          <input id="b-etiqueta" name="etiqueta" className="form-control" list="lista-etiquetas" maxLength={100}
            value={form.etiqueta} onChange={cambiar} placeholder="Ej: Noticias" required />
          <datalist id="lista-etiquetas">{etiquetas.map((t) => <option key={t} value={t} />)}</datalist>
        </div>
        <div className="col-md-8">
          <label className="form-label" htmlFor="b-titulo">Título</label>
          <input id="b-titulo" name="titulo" className="form-control" maxLength={200} value={form.titulo} onChange={cambiar} required />
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="b-resumen">Resumen <Contador valor={form.resumen} max={1000} /></label>
          <textarea id="b-resumen" name="resumen" rows={2} maxLength={1000} className="form-control"
            value={form.resumen} onChange={cambiar} required />
          <div className="form-text">Se muestra en la tarjeta del listado del blog.</div>
        </div>

        <div className="col-md-4">
          <label className="form-label" htmlFor="b-autor">Autor</label>
          <input id="b-autor" name="autor" className="form-control" maxLength={100} value={form.autor} onChange={cambiar} required />
        </div>
        <div className="col-md-8">
          <label className="form-label" htmlFor="b-imagen">Imagen de portada <small className="text-muted">(opcional)</small></label>
          <div className="d-flex gap-2 align-items-center">
            <div className="blog-miniatura">
              <ImagenBlog key={form.imagen} blog={{ imagen: form.imagen, etiqueta: form.etiqueta || 'Sin imagen', titulo: form.titulo }} />
            </div>
            <div className="flex-grow-1">
              <input id="b-imagen" name="imagen" className="form-control mb-1" maxLength={500}
                placeholder="https://… o /uploads/…" value={form.imagen} onChange={cambiar} />
              <label className="btn btn-sm btn-outline-secondary m-0">
                {subiendo ? 'Subiendo…' : 'Subir desde mi computador'}
                <input type="file" accept="image/*" hidden onChange={subirImagen} disabled={subiendo} />
              </label>
              {form.imagen && <button type="button" className="btn btn-sm btn-link text-danger" onClick={() => setForm({ ...form, imagen: '' })}>Quitar</button>}
            </div>
          </div>
        </div>
        {form.imagen && (
          <div className="col-12">
            <label className="form-label" htmlFor="b-alt">Texto alternativo de la imagen <small className="text-muted">(describe la imagen para lectores de pantalla)</small></label>
            <input id="b-alt" name="textoAlternativo" className="form-control" maxLength={255} value={form.textoAlternativo} onChange={cambiar} />
          </div>
        )}

        <div className="col-12">
          <label className="form-label" htmlFor="b-intro">Introducción <Contador valor={form.introduccion} max={10000} /></label>
          <textarea id="b-intro" name="introduccion" rows={3} maxLength={10000} className="form-control"
            value={form.introduccion} onChange={cambiar} required />
        </div>

        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h3 className="h6 m-0">Secciones</h3>
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={form.secciones.length >= 50}
              onClick={() => setForm({ ...form, secciones: [...form.secciones, nuevaSeccion()] })}>+ Agregar sección</button>
          </div>
          {form.secciones.map((s, i) => (
            <div key={i} className="blog-seccion-form">
              <div className="d-flex gap-2 mb-2">
                <input className="form-control" placeholder={`Título de la sección ${i + 1}`} aria-label={`Título de la sección ${i + 1}`}
                  maxLength={200} value={s.titulo} onChange={(e) => cambiarSeccion(i, 'titulo', e.target.value)} required />
                <button type="button" className="btn btn-outline-secondary" aria-label="Subir sección" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                <button type="button" className="btn btn-outline-secondary" aria-label="Bajar sección" disabled={i === form.secciones.length - 1} onClick={() => mover(i, 1)}>↓</button>
                <button type="button" className="btn btn-outline-danger" aria-label="Quitar sección" disabled={form.secciones.length === 1} onClick={() => quitar(i)}>✕</button>
              </div>
              <textarea className="form-control" rows={3} maxLength={10000} placeholder="Texto de la sección. Deja una línea en blanco para separar párrafos."
                aria-label={`Texto de la sección ${i + 1}`} value={s.texto} onChange={(e) => cambiarSeccion(i, 'texto', e.target.value)} required />
            </div>
          ))}
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="b-consejo">💡 Consejo final <small className="text-muted">(opcional)</small> <Contador valor={form.consejo} max={5000} /></label>
          <textarea id="b-consejo" name="consejo" rows={2} maxLength={5000} className="form-control" value={form.consejo} onChange={cambiar} />
        </div>
      </form>
    </Modal>
  )
}

export default function AdminBlogs() {
  const api = useApi()
  const [blogs, setBlogs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [texto, setTexto] = useState('')
  const [etiqueta, setEtiqueta] = useState('')
  const [formulario, setFormulario] = useState(null) // null | 'nuevo' | blog
  const [aBorrar, setAborrar] = useState(null)
  const [borrando, setBorrando] = useState(false)

  const cargar = useCallback(() => {
    setCargando(true)
    api('/api/blogs')
      .then((d) => setBlogs([...d].sort((a, b) => new Date(b.creadoEn) - new Date(a.creadoEn) || b.id - a.id)))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [api])
  useEffect(cargar, [cargar])

  const etiquetas = useMemo(() => [...new Set([...ETIQUETAS_SUGERIDAS, ...blogs.map((b) => b.etiqueta)])].sort((a, b) => a.localeCompare(b, 'es')), [blogs])
  const usadas = useMemo(() => [...new Set(blogs.map((b) => b.etiqueta))].sort((a, b) => a.localeCompare(b, 'es')), [blogs])

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase()
    return blogs.filter((b) => (!etiqueta || b.etiqueta === etiqueta) && (!t || `${b.titulo} ${b.autor} ${b.resumen}`.toLowerCase().includes(t)))
  }, [blogs, texto, etiqueta])

  const guardado = (b, editado) => {
    setBlogs((lista) => {
      const sinEste = lista.filter((x) => x.id !== b.id)
      return [b, ...sinEste].sort((x, y) => new Date(y.creadoEn) - new Date(x.creadoEn) || y.id - x.id)
    })
    setFormulario(null)
    setAviso(editado ? 'Publicación actualizada.' : 'Publicación creada.')
  }

  const eliminar = async () => {
    setBorrando(true)
    try {
      await api(`/api/blogs/${aBorrar.id}`, { method: 'DELETE' })
      setBlogs((lista) => lista.filter((x) => x.id !== aBorrar.id))
      setAviso(`Se eliminó "${aBorrar.titulo}".`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBorrando(false)
      setAborrar(null)
    }
  }

  return (
    <section className="panel">
      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <div className="flex-grow-1">
          <label className="form-label small mb-1" htmlFor="bl-texto">Buscar</label>
          <input id="bl-texto" className="form-control" placeholder="Título, autor o resumen" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        <div>
          <label className="form-label small mb-1" htmlFor="bl-etiqueta">Categoría</label>
          <select id="bl-etiqueta" className="form-select" value={etiqueta} onChange={(e) => setEtiqueta(e.target.value)}>
            <option value="">Todas</option>
            {usadas.map((e) => <option key={e}>{e}</option>)}
          </select>
        </div>
        <button className="btn btn-gamer" onClick={() => { setAviso(''); setFormulario('nuevo') }}>+ Nueva publicación</button>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {aviso && <div className="alert alert-success py-2" role="status">{aviso}</div>}

      {cargando ? <p>Cargando publicaciones…</p> : (
        <div className="table-responsive">
          <table className="table tabla-admin align-middle">
            <thead>
              <tr><th>Portada</th><th>Título</th><th>Categoría</th><th>Autor</th><th>Publicado</th><th className="text-end">Acciones</th></tr>
            </thead>
            <tbody>
              {visibles.map((b) => (
                <tr key={b.id}>
                  <td><div className="blog-miniatura"><ImagenBlog blog={b} /></div></td>
                  <td>
                    <div className="fw-bold">{b.titulo}</div>
                    <small className="text-muted d-block text-truncate" style={{ maxWidth: 320 }}>{b.resumen}</small>
                    <small className="text-muted">{b.secciones.length} sección(es)</small>
                  </td>
                  <td><span className="badge blog-etiqueta">{b.etiqueta}</span></td>
                  <td>{b.autor}</td>
                  <td className="text-nowrap">{fechaLarga(b.creadoEn)}</td>
                  <td className="text-end text-nowrap">
                    <Link className="btn btn-sm btn-outline-secondary me-1" to={`/blogs/${b.id}`}>Ver</Link>
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => { setAviso(''); setFormulario(b) }}>Editar</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setAborrar(b)}>Eliminar</button>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-4">No hay publicaciones.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <p className="small text-muted m-0">Mostrando {visibles.length} de {blogs.length} publicaciones.</p>

      {formulario && (
        <FormBlog blog={formulario === 'nuevo' ? null : formulario} etiquetas={etiquetas}
          onCerrar={() => setFormulario(null)} onGuardado={guardado} />
      )}

      {aBorrar && (
        <Modal titulo="Eliminar publicación" ancho="" onClose={() => setAborrar(null)}
          pie={<>
            <button className="btn btn-outline-secondary" onClick={() => setAborrar(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={eliminar} disabled={borrando}>{borrando ? 'Eliminando…' : 'Sí, eliminar'}</button>
          </>}>
          <p className="m-0">¿Seguro que quieres eliminar <strong>{aBorrar.titulo}</strong>? Esta acción no se puede deshacer.</p>
        </Modal>
      )}
    </section>
  )
}
