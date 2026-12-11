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

const pendientes = { nosotros: 'Nosotros', blogs: 'Blogs', contacto: 'Contacto'}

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
