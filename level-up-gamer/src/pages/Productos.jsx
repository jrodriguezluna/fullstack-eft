import { useState } from 'react'
import Filtros, { filtrosIniciales } from '../components/Filtros'
import ListaProductos from '../components/ListaProductos'
import { useProductos } from '../data/productos'

export default function Productos() {
  const { productos, cargando, error } = useProductos()
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const { texto, categoria, maximo, orden } = filtros

  const categorias = [...new Set(productos.map((p) => p.categoria))]
  const visibles = productos.filter((p) =>
    p.nombre.toLowerCase().includes(texto.trim().toLowerCase()) &&
    (!categoria || p.categoria === categoria) &&
    (maximo === '' || p.precio <= Number(maximo))
  )
  if (orden) visibles.sort((a, b) => (orden === 'asc' ? a.precio - b.precio : b.precio - a.precio))

  if (cargando) return <p>Cargando productos…</p>
  if (error) return <p className="text-danger">No se pudieron cargar los productos ({error}). ¿Está corriendo el backend?</p>

  return (
    <>
      <h1 className="mb-3">Productos</h1>
      <div className="row g-3">
        <div className="col-md-3">
          <Filtros filtros={filtros} setFiltros={setFiltros} categorias={categorias} />
        </div>
        <div className="col-md-9">
          {visibles.length ? <ListaProductos productos={visibles} columnas="col-sm-6 col-xl-4" />
            : <p>No hay productos con esos filtros. Prueba limpiarlos.</p>}
        </div>
      </div>
    </>
  )
}
