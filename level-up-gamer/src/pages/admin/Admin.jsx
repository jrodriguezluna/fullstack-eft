import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AdminResumen from './AdminResumen'
import AdminProductos from './AdminProductos'
import AdminUsuarios from './AdminUsuarios'
import AdminBlogs from './AdminBlogs'

export default function Admin() {
  const { usuario } = useAuth()

  if (!usuario) return <Navigate to="/login" replace state={{ desde: '/admin' }} />

  if (usuario.rol !== 'ADMIN') {
    return (
      <div className="carrito-vacio">
        <div className="me-auto">
          <h1 className="h5 mb-1">Acceso restringido</h1>
          <p className="m-0 small">Esta sección es solo para administradores.</p>
        </div>
        <Link to="/">Volver al inicio</Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="mb-1">Panel de administración</h1>
      <p className="text-muted">Sesión: {usuario.nombre} · {usuario.email}</p>

      <ul className="nav nav-tabs admin-tabs mb-4">
        <li className="nav-item"><NavLink end to="/admin" className="nav-link">Resumen</NavLink></li>
        <li className="nav-item"><NavLink to="/admin/productos" className="nav-link">Productos</NavLink></li>
        <li className="nav-item"><NavLink to="/admin/usuarios" className="nav-link">Usuarios</NavLink></li>
        <li className="nav-item"><NavLink to="/admin/blogs" className="nav-link">Blog</NavLink></li>
      </ul>

      <Routes>
        <Route index element={<AdminResumen />} />
        <Route path="productos" element={<AdminProductos />} />
        <Route path="usuarios" element={<AdminUsuarios />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
        <Route path="blogs" element={<AdminBlogs />} />
      </Routes>
    </>
  )
}
