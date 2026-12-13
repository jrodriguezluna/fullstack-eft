import { Link } from 'react-router-dom'

export default function Nosotros() {
  return (
    <section className="nosotros">
      <div className="nosotros-portada rounded-3 overflow-hidden mb-4">
        <div className="row g-0 align-items-center">
          <div className="col-lg-7 p-4 p-md-5">
            <span className="nosotros-etiqueta">Nosotros</span>
            <h1 className="mt-3">Hechos para gamers, por gamers</h1>
            <p className="lead mb-0">
              En Level-Up Gamer buscamos que tengas la mejor experiencia gaming otorgandote lo mejor en
              juegos y accesorios seleccionados para todos los estilos de juego.
            </p>
          </div>
          <div className="col-lg-5 nosotros-imagen-wrap">
            <img src="/img/EXTRA001.jpg" alt="Control inalámbrico para videojuegos" />
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <article className="nosotros-panel h-100">
            <span className="nosotros-icono" aria-hidden="true">01</span>
            <h2>Nuestra misión</h2>
            <p>
              Entregar una experiencia de compra cercana y confiable, con productos
              que van desde consolas, accesorios y diferentes juegos desde los primeros lanzamientos hasta los mas recientes.
            </p>
          </article>
        </div>
        <div className="col-md-6">
          <article className="nosotros-panel h-100">
            <span className="nosotros-icono" aria-hidden="true">02</span>
            <h2>Nuestra visión</h2>
            <p>
              Creemos que en chile cada jugador merece lo mejor para dar lo mejor y disfrutar de cada videojuego.
              Nosotros creemos que cada uno debe poder mejorar
              su setup, descubrir nuevos juegos y compartir su pasión por el gaming sin restricciones.
            </p>
          </article>
        </div>
      </div>

      <div className="nosotros-valores rounded-3 p-4 p-md-5 mb-4">
        <h2 className="text-center mb-4">Lo que nos mueve</h2>
        <div className="row g-3 text-center">
          <div className="col-md-4">
            <img className="nosotros-valor-imagen" src="/img/EXTRA002.jpg" alt="Jugadores compartiendo una partida" />
            <strong>Comunidad</strong>
            <p className="mb-0 mt-2">Conectamos a jugadores de todos los niveles.</p>
          </div>
          <div className="col-md-4">
            <img className="nosotros-valor-imagen" src="/img/AC001.jpg" alt="Control de videojuegos de calidad" />
            <strong>Calidad</strong>
            <p className="mb-0 mt-2">Elegimos productos pensados para durar.</p>
          </div>
          <div className="col-md-4">
            <img className="nosotros-valor-imagen" src="/img/EXTRA003.jpg" alt="Corazón pixelado que representa nuestra pasión por los videojuegos" />
            <strong>Pasión</strong>
            <p className="mb-0 mt-2">Vivimos el mundo gamer tanto como tú.</p>
          </div>
        </div>
      </div>

      <div className="nosotros-cta text-center rounded-3 p-4 p-md-5">
        <h2>¿Listo para subir de nivel?</h2>
        <p>Explora nuestros productos y encuentra tu próximo upgrade.</p>
        <Link className="btn btn-gamer" to="/productos">Ver productos</Link>
      </div>
    </section>
  )
}
