import { Link } from 'react-router-dom'

const navegacion = [['/productos', 'Productos'], ['/nosotros', 'Nosotros'], ['/blogs', 'Blogs'], ['/contacto', 'Contacto']]
const cuenta = [['/login', 'Iniciar sesión'], ['/registro', 'Registrarse'], ['/carrito', 'Mi carrito']]

export default function Footer() {
  return (
    <footer className="pie pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <Link to="/" className="marca fs-4 text-decoration-none">Level-Up Gamer</Link>
            <p className="mt-2 text-white-50">Juegos, consolas y accesorios para subir de nivel tu setup. Envíos a todo Chile.</p>
          </div>

          <div className="col-6 col-lg-2">
            <h6>Navegación</h6>
            <ul className="list-unstyled">
              {navegacion.map(([to, t]) => <li key={to}><Link to={to}>{t}</Link></li>)}
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6>Mi cuenta</h6>
            <ul className="list-unstyled">
              {cuenta.map(([to, t]) => <li key={to}><Link to={to}>{t}</Link></li>)}
            </ul>
          </div>

          <div className="col-lg-4">
            <h6>Contacto</h6>
            <ul className="list-unstyled text-white-50">
              <li> contacto@levelupgamer.cl</li>
              <li> +56 9 1234 5678</li>
              <li> Santiago, Chile</li>
            </ul>
          </div>
        </div>

        <hr className="border-secondary my-4" />
        <p className="text-center text-white-50 small m-0">
          © {new Date().getFullYear()} Level-Up Gamer. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
