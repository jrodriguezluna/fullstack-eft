import { createContext, useContext, useEffect, useState } from 'react'

const CarritoContext = createContext()
export const useCarrito = () => useContext(CarritoContext)

const leer = () => {
  try { return JSON.parse(localStorage.getItem('carrito')) || [] } catch { return [] }
}

export function CarritoProvider({ children }) {
  const [items, setItems] = useState(leer)
  useEffect(() => localStorage.setItem('carrito', JSON.stringify(items)), [items])

  // Regla: la cantidad nunca supera el stock; en 0 se elimina
  const cambiar = (producto, delta) => setItems((actual) => {
    const previo = actual.find((i) => i.codigo === producto.codigo)
    const cantidad = Math.min((previo?.cantidad || 0) + delta, producto.stock)
    if (cantidad <= 0) return actual.filter((i) => i.codigo !== producto.codigo)
    if (previo) return actual.map((i) => (i.codigo === producto.codigo ? { ...i, cantidad } : i))
    return [...actual, { ...producto, cantidad }]
  })

  const unidades = items.reduce((s, i) => s + i.cantidad, 0)
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0)

  return <CarritoContext.Provider value={{ items, cambiar, unidades, total }}>{children}</CarritoContext.Provider>
}
