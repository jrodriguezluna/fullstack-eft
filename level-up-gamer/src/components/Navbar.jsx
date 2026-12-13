import { Link, NavLink } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'

const enlaces = [['/productos', 'Productos'], ['/nosotros', 'Nosotros'], ['/blogs', 'Blogs'], ['/contacto', 'Contacto']]

export default function Navbar() {
  const { unidades } = useCarrito()
  const { usuario, logout } = useAuth()
  return (
    <nav className="navbar navbar-dark">
      <div className="container gap-3">
        {/* El título funciona como Home */}
        <Link className="navbar-brand marca" to="/">Level-Up Gamer</Link>

        <div className="d-flex flex-wrap gap-3">
          {enlaces.map(([to, texto]) => <NavLink key={to} to={to} className="nav-link">{texto}</NavLink>)}
        </div>

        <div className="d-flex align-items-center gap-2 ms-auto">
          <Link className="btn btn-gamer" to="/carrito">Carrito ({unidades})</Link>
          {usuario ? (
            <>
              {usuario.rol === 'ADMIN' && <NavLink className="nav-link admin-link" to="/admin">Panel admin</NavLink>}
              <NavLink className="nav-link" to="/cuenta" title="Mi cuenta">Hola, {usuario.nombre.split(' ')[0]}</NavLink>
              <button className="btn btn-link nav-link" onClick={logout}>Cerrar sesión</button>
            </>
          ) : (
            <>
              <NavLink className="nav-link" to="/login">Login</NavLink>
              <span className="text-white-50">/</span>
              <NavLink className="nav-link" to="/registro">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}