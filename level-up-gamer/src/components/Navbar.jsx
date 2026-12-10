import { Link, NavLink } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'

const enlaces = [['/', 'Home'], ['/productos', 'Productos'], ['/nosotros', 'Nosotros'], ['/blogs', 'Blogs'], ['/contacto', 'Contacto'], ['/login', 'Iniciar sesión'], ['/registro', 'Registrarse']]

export default function Navbar() {
  const { unidades } = useCarrito()
  return (
    <nav className="navbar navbar-dark">
      <div className="container gap-2">
        <Link className="navbar-brand marca" to="/">Level-Up Gamer</Link>
        <div className="d-flex flex-wrap gap-3">
          {enlaces.map(([to, texto]) => <NavLink key={to} to={to} className="nav-link">{texto}</NavLink>)}
        </div>
        <Link className="btn btn-gamer" to="/carrito">Carrito ({unidades})</Link>
      </div>
    </nav>
  )
}
