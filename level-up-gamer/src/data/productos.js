const img = (t) => `https://placehold.co/400x300/2b1a5c/ffcc33?text=${encodeURIComponent(t)}`

export const productos = [
  { codigo: 'JU001', nombre: 'Juego de aventura', categoria: 'Juegos', precio: 39990, stock: 10 },
  { codigo: 'JU002', nombre: 'Juego de carreras', categoria: 'Juegos', precio: 29990, stock: 8 },
  { codigo: 'CO001', nombre: 'Consola portátil', categoria: 'Consolas', precio: 249990, stock: 4 },
  { codigo: 'AC001', nombre: 'Control inalámbrico', categoria: 'Accesorios', precio: 34990, stock: 15 },
  { codigo: 'AC002', nombre: 'Audífonos gamer', categoria: 'Accesorios', precio: 44990, stock: 6 },
  { codigo: 'AC003', nombre: 'Mouse gamer', categoria: 'Accesorios', precio: 19990, stock: 12 },
].map((p) => ({ ...p, imagen: img(p.nombre), descripcion: `${p.nombre}.` }))

export const precioCLP = (n) => n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })
