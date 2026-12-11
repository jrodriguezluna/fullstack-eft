const beneficios = [
  'Seguimiento de tus pedidos',
  'Checkout más rápido con tu dirección guardada',
  'Ofertas y lanzamientos antes que nadie',
]

export default function PanelAcceso({ titulo }) {
  return (
    <aside className="acceso-lado d-none d-md-flex">
      <span className="marca fs-4">Level-Up Gamer</span>
      <div>
        <h2 className="acceso-titulo">{titulo}</h2>
        <ul className="acceso-beneficios">
          {beneficios.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </div>
      <small className="text-white-50">Envíos a todo Chile</small>
    </aside>
  )
}