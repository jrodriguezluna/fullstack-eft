import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Productos from './pages/Productos'
import Detalle from './pages/Detalle'
import Carrito from './pages/Carrito'
import EnConstruccion from './pages/EnConstruccion'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Admin from './pages/admin/Admin'
import Cuenta from './pages/Cuenta'
import Nosotros from './pages/Nosotros'
import Contacto from './pages/Contacto'

const pendientes = { blogs: 'Blogs' }

export default function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="container py-4 flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/productos/:codigo" element={<Detalle />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/cuenta" element={<Cuenta  />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/admin/*" element={<Admin />} />
          {Object.entries(pendientes).map(([ruta, titulo]) => (
            <Route key={ruta} path={'/' + ruta} element={<EnConstruccion titulo={titulo} />} />
          ))}
          <Route path="*" element={<EnConstruccion titulo="Página no encontrada" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
