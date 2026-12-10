import { Link } from 'react-router-dom'
import ListaProductos from '../components/ListaProductos'
import { useProductos } from '../data/productos'

export default function Home() {
  const { productos, cargando, error } = useProductos()
  return (
    <>
      <section className="hero rounded-3 p-5 mb-4">
        <h1>Sube de nivel tu setup</h1>
        <p>Juegos, consolas y accesorios en un solo lugar.</p>
        <Link className="btn btn-gamer" to="/productos">Ver productos</Link>
      </section>
      {cargando && <p>Cargando productos…</p>}
      {error && <p className="text-danger">No se pudieron cargar los productos ({error}). ¿Está corriendo el backend?</p>}
      <ListaProductos productos={productos.slice(0, 4)} />
    </>
  )
}
