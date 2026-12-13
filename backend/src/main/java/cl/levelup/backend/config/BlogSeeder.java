package cl.levelup.backend.config;

import cl.levelup.backend.model.Blog;
import cl.levelup.backend.model.BlogSeccion;
import cl.levelup.backend.repository.BlogRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Carga publicaciones de ejemplo la primera vez (cuando no hay ninguna).
 * El administrador puede editarlas o eliminarlas desde el panel.
 * Para desactivarlo: app.seed.blogs=false
 */
@Component
public class BlogSeeder implements ApplicationRunner {
    private final BlogRepository repository;

    @Value("${app.seed.blogs:true}")
    private boolean activo;

    public BlogSeeder(BlogRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!activo || repository.count() > 0) {
            return;
        }

        guardar(new Blog("Noticias", "¡Level-Up Gamer ya está en línea!",
                "Presentamos nuestra tienda online con juegos, consolas y accesorios para subir de nivel tu setup.",
                "Equipo Level-Up Gamer", null, null,
                "Hoy abrimos las puertas de Level-Up Gamer, una tienda pensada para quienes disfrutan los videojuegos tanto como nosotros. "
                        + "Queremos que encuentres en un solo lugar todo lo que necesitas para jugar mejor.",
                "Crea tu cuenta para guardar tu dirección y revisar el historial de tus pedidos cuando quieras."),
                new BlogSeccion("¿Qué vas a encontrar?",
                        "Juegos para distintos estilos, consolas portátiles y accesorios como controles, audífonos y mouse gamer. "
                                + "Iremos sumando productos y te contaremos cada novedad aquí, en el blog."),
                new BlogSeccion("Compra con tranquilidad",
                        "Puedes armar tu carrito sin iniciar sesión y completar la compra cuando estés listo. "
                                + "Hacemos envíos a todo Chile."));

        guardar(new Blog("Guías", "Cómo elegir tus audífonos gamer",
                "Sonido, comodidad y micrófono: lo que debes revisar antes de comprar tus próximos audífonos.",
                "Equipo Level-Up Gamer", null, null,
                "Unos buenos audífonos cambian por completo la experiencia de juego: escuchas mejor los detalles y te comunicas con tu equipo. "
                        + "Esta guía rápida te ayuda a decidir.",
                "Si juegas varias horas seguidas, prioriza la comodidad por sobre cualquier otra característica."),
                new BlogSeccion("Calidad de sonido",
                        "Busca un sonido equilibrado que te permita distinguir pasos, disparos y música sin que un rango opaque a los demás."),
                new BlogSeccion("Comodidad",
                        "Revisa el peso, el acolchado de las almohadillas y el ajuste de la diadema. Unos audífonos incómodos terminan guardados en un cajón."),
                new BlogSeccion("Micrófono y conexión",
                        "Un micrófono claro es clave en juegos en equipo. Verifica también que el tipo de conexión sea compatible con tu consola o computador."));

        guardar(new Blog("Consejos", "5 consejos para cuidar tu consola portátil",
                "Pequeños hábitos que alargan la vida de tu consola y mantienen su batería en buen estado.",
                "Equipo Level-Up Gamer", null, null,
                "Una consola portátil acompaña a todas partes, y por eso se desgasta más rápido. Con estos cuidados básicos puedes mantenerla como nueva.",
                "Guárdala siempre en una funda: la mayoría de los daños son por golpes y rayones."),
                new BlogSeccion("Cuida la batería",
                        "Evita dejarla totalmente descargada por semanas y no la expongas a lugares muy calurosos, como el auto en verano."),
                new BlogSeccion("Limpieza y almacenamiento",
                        "Limpia la pantalla con un paño de microfibra seco y mantén los puertos libres de polvo. Guárdala en un lugar fresco y seco."));

        guardar(new Blog("Lanzamientos", "Nuevos accesorios disponibles en la tienda",
                "Controles inalámbricos, audífonos y mouse gamer ya están disponibles para tu setup.",
                "Equipo Level-Up Gamer", null, null,
                "Sumamos accesorios para que mejores tu equipamiento sin gastar de más. Conoce lo que acaba de llegar.",
                null),
                new BlogSeccion("Control inalámbrico",
                        "Libertad de movimiento y buena respuesta para tus sesiones de juego en consola o computador."),
                new BlogSeccion("Audífonos y mouse gamer",
                        "Una dupla pensada para jugar cómodo y con precisión. Revisa su disponibilidad en la sección Productos."));
    }

    private void guardar(Blog blog, BlogSeccion... secciones) {
        blog.reemplazarSecciones(List.of(secciones));
        repository.save(blog);
    }
}
