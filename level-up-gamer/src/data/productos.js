import { useEffect, useState } from 'react'

const placeholder = (t) => `https://placehold.co/400x300/2b1a5c/ffcc33?text=${encodeURIComponent(t)}`

// Si una imagen no existe, se muestra el placeholder
export const alFallar = (p) => (e) => {
  e.currentTarget.onerror = null
  e.currentTarget.src = placeholder(p.nombre)
}

// Si la BD no trae imagen o descripción, se rellenan
const completar = (p) => ({
  ...p,
  imagen: p.imagen || `/img/${p.codigo}.jpg`, // sin imagen en la BD → public/img/CODIGO.jpg
  descripcion: p.descripcion || `${p.nombre}.`,
})

export function useProductos() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/productos')
      .then((r) => { if (!r.ok) throw new Error('Error ' + r.status); return r.json() })
      .then((data) => setProductos(data.map(completar)))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  return { productos, cargando, error }
}

export function useProducto(codigo) {
  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    setCargando(true)
    fetch(`/api/productos/${codigo}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => setProducto(p ? completar(p) : null))
      .catch(() => setProducto(null))
      .finally(() => setCargando(false))
  }, [codigo])

  return { producto, cargando }
}

export const precioCLP = (n) => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })