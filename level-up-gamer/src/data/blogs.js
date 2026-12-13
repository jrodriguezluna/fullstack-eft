import { useEffect, useState } from 'react'

const masNuevoPrimero = (a, b) => new Date(b.creadoEn) - new Date(a.creadoEn) || b.id - a.id

export function useBlogs() {
  const [blogs, setBlogs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/blogs')
      .then((r) => { if (!r.ok) throw new Error('Error ' + r.status); return r.json() })
      .then((data) => setBlogs([...data].sort(masNuevoPrimero)))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  return { blogs, cargando, error }
}

export function useBlog(id) {
  const [blog, setBlog] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    fetch(`/api/blogs/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setBlog)
      .catch(() => setBlog(null))
      .finally(() => setCargando(false))
  }, [id])

  return { blog, cargando }
}

export const fechaLarga = (f) => (f ? new Date(f).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

// Divide un texto en párrafos (separados por una línea en blanco)
export const parrafos = (t) => (t || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
