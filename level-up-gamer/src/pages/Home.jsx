import { Link } from 'react-router-dom'
import ListaProductos from '../components/ListaProductos'
import { productos } from '../data/productos'

export default function Home() {
  return (
    <>
      <section className="hero rounded-3 p-5 mb-4">
        <h1>Sube de nivel tu setup</h1>
        <p>Juegos, consolas y accesorios en un solo lugar.</p>
        <Link className="btn btn-gamer" to="/productos">Ver productos</Link>
      </section>
      <ListaProductos productos={productos.slice(0, 4)} />
    </>
  )
}
