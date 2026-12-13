import { useState } from 'react'

export default function Contacto() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  async function enviarConsulta(event) {
    event.preventDefault()
    const form = event.currentTarget
    const datos = new FormData(form)
    setEnviando(true)
    setError('')
    setExito('')

    try {
      const respuesta = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: datos.get('nombre'),
          email: datos.get('correo'),
          mensaje: `Motivo: ${datos.get('asunto')}\n\n${datos.get('mensaje')}`,
        }),
      })
      const resultado = await respuesta.json().catch(() => null)
      if (!respuesta.ok) {
        throw new Error(resultado?.mensaje || 'No se pudo registrar tu consulta. Inténtalo nuevamente.')
      }
      if (resultado?.ok !== true) {
        throw new Error('El servidor no confirmó el registro de tu consulta.')
      }

      form.reset()
      setExito('Tu consulta quedó registrada. Gracias por escribirnos.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar tu consulta. Inténtalo nuevamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="contacto">
      <header className="contacto-encabezado rounded-3 p-4 p-md-5 mb-4">
        <span className="nosotros-etiqueta">Estamos para ayudarte</span>
        <h1 className="mt-3">Hablemos</h1>
        <p className="mb-0">¿Tienes dudas sobre un producto o pedido? Escríbenos y conversemos.</p>
      </header>

      <div className="row g-4">
        <div className="col-lg-5">
          <aside className="contacto-info h-100">
            <h2>Información de contacto</h2>
            <p className="text-secondary mb-4">Puedes comunicarte con nosotros por estos medios:</p>

            <div className="contacto-dato">
              <span className="contacto-dato-icono" aria-hidden="true">@</span>
              <div>
                <h3>Correo</h3>
                <a href="mailto:contacto@levelupgamer.cl">contacto@levelupgamer.cl</a>
              </div>
            </div>

            <div className="contacto-dato">
              <span className="contacto-dato-icono" aria-hidden="true">+</span>
              <div>
                <h3>Teléfono</h3>
                <a href="tel:+56912345678">+56 9 1234 5678</a>
              </div>
            </div>

            <div className="contacto-dato">
              <span className="contacto-dato-icono" aria-hidden="true">*</span>
              <div>
                <h3>Ubicación</h3>
                <p className="mb-0">Santiago, Chile</p>
              </div>
            </div>

            <div className="contacto-nota mt-4">
              <strong>¿Prefieres escribirnos?</strong>
              <p className="mb-0 mt-1">Las consultas enviadas desde aquí quedan registradas para que nuestro equipo pueda revisarlas.</p>
            </div>
          </aside>
        </div>

        <div className="col-lg-7">
          <form className="contacto-formulario" onSubmit={enviarConsulta}>
            <h2>Envíanos un mensaje</h2>
            <p className="text-secondary mb-4">Los campos marcados son obligatorios.</p>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {exito && <div className="alert alert-success" role="status">{exito}</div>}

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="contacto-nombre">Nombre</label>
                <input className="form-control" id="contacto-nombre" name="nombre" autoComplete="name" required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="contacto-correo">Correo electrónico</label>
                <input className="form-control" id="contacto-correo" name="correo" type="email" autoComplete="email" required />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="contacto-asunto">Motivo de contacto</label>
                <select className="form-select" id="contacto-asunto" name="asunto" defaultValue="" required>
                  <option value="" disabled>Selecciona un motivo</option>
                  <option>Consulta general</option>
                  <option>Pedido o despacho</option>
                  <option>Producto</option>
                  <option>Otro</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="contacto-mensaje">Mensaje</label>
                <textarea className="form-control" id="contacto-mensaje" name="mensaje" rows="5" required />
              </div>
              <div className="col-12">
                <button className="btn btn-gamer" type="submit" disabled={enviando}>
                  {enviando ? 'Enviando consulta…' : 'Enviar consulta'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
