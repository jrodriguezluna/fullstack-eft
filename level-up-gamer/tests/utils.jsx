import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { vi } from 'vitest'
import { AuthProvider } from '../src/context/AuthContext'
import { CarritoProvider } from '../src/context/CarritoContext'

// ---------- Datos de ejemplo ----------
export const producto = (extra = {}) => ({
  codigo: 'JU001',
  nombre: 'Catan',
  categoria: 'Juegos de Mesa',
  precio: 29990,
  stock: 10,
  descripcion: 'Juego de estrategia',
  imagen: '/img/JU001.jpg',
  ...extra,
})

export const usuarioCliente = (extra = {}) => ({
  id: 1,
  token: 'tok-cliente',
  nombre: 'Ana Pérez',
  apellido: 'Pérez',
  email: 'ana@correo.cl',
  rol: 'CLIENTE',
  telefono: '+56912345678',
  region: 'Valparaíso',
  comuna: 'Viña del Mar',
  direccion: 'Calle 1 #123',
  proveedor: 'LOCAL',
  ...extra,
})

export const usuarioAdmin = (extra = {}) =>
  usuarioCliente({ id: 99, token: 'tok-admin', nombre: 'Root Admin', email: 'admin@levelup.cl', rol: 'ADMIN', ...extra })

// ---------- fetch falso ----------
// rutas: { 'GET /api/productos': datos | (opciones, url) => datos | Response-like }
// Un valor { __status: 404, body: {...} } fuerza el status.
export function mockFetch(rutas = {}) {
  const llamadas = []
  const fn = vi.fn(async (url, opciones = {}) => {
    const metodo = (opciones.method || 'GET').toUpperCase()
    const ruta = String(url).split('?')[0]
    llamadas.push({ url: String(url), metodo, opciones })
    const clave = [`${metodo} ${url}`, `${metodo} ${ruta}`].find((k) => k in rutas)
    if (!clave) return respuesta(404, { mensaje: `sin mock para ${metodo} ${url}` })
    let valor = rutas[clave]
    if (typeof valor === 'function') valor = await valor(opciones, String(url))
    if (valor instanceof Error) throw valor
    if (valor && valor.__status) return respuesta(valor.__status, valor.body)
    return respuesta(200, valor)
  })
  fn.llamadas = llamadas
  vi.stubGlobal('fetch', fn)
  return fn
}

export function respuesta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body === undefined) throw new Error('sin cuerpo')
      return body
    },
  }
}

export const cuerpoDe = (llamada) => JSON.parse(llamada.opciones.body)

// ---------- render con todos los providers ----------
function Ubicacion() {
  const { pathname, search } = useLocation()
  return <div data-testid="ubicacion">{pathname + search}</div>
}

/**
 * Renderiza `ui` dentro de Router + AuthProvider + CarritoProvider.
 * - ruta: URL inicial (por defecto '/')
 * - path: patrón de ruta donde se monta `ui` (por defecto = ruta, p.ej. '/productos/:codigo')
 * - usuario: si viene, se guarda en localStorage ANTES de montar (sesión iniciada)
 * - carrito: items iniciales en localStorage
 * Cualquier otra URL muestra <Ubicacion/>, útil para comprobar redirecciones.
 */
export function renderApp(ui, { ruta = '/', path, usuario, carrito, estado } = {}) {
  if (usuario) localStorage.setItem('usuario', JSON.stringify(usuario))
  if (carrito) localStorage.setItem('carrito', JSON.stringify(carrito))
  const patron = path ?? ruta.split('?')[0]
  const entrada = estado ? { pathname: ruta, state: estado } : ruta
  return render(
    <MemoryRouter initialEntries={[entrada]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <CarritoProvider>
          <Routes>
            <Route path={patron} element={ui} />
            <Route path="*" element={<Ubicacion />} />
          </Routes>
        </CarritoProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}

export const normalizar = (s) => String(s).replace(/\s/g, ' ')
