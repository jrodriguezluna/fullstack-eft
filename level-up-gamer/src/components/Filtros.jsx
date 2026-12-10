export const filtrosIniciales = { texto: '', categoria: '', maximo: '', orden: '' }

export default function Filtros({ filtros, setFiltros, categorias }) {
  const cambiar = (e) => setFiltros({ ...filtros, [e.target.name]: e.target.value })
  return (
    <aside className="card card-body gap-3">
      <h5 className="m-0">Filtros</h5>
      <label>Buscar
        <input className="form-control" name="texto" value={filtros.texto} onChange={cambiar} />
      </label>
      <label>Categoría
        <select className="form-select" name="categoria" value={filtros.categoria} onChange={cambiar}>
          <option value="">Todas</option>
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Precio máximo
        <input type="number" min="0" className="form-control" name="maximo" value={filtros.maximo} onChange={cambiar} />
      </label>
      <label>Ordenar por
        <select className="form-select" name="orden" value={filtros.orden} onChange={cambiar}>
          <option value="">Sin orden</option>
          <option value="asc">Precio: menor a mayor</option>
          <option value="desc">Precio: mayor a menor</option>
        </select>
      </label>
      <button className="btn btn-outline-secondary" onClick={() => setFiltros(filtrosIniciales)}>Limpiar filtros</button>
    </aside>
  )
}
