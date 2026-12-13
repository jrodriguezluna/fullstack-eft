package cl.levelup.backend.repository;

import cl.levelup.backend.model.Blog;
import cl.levelup.backend.model.BlogSeccion;
import cl.levelup.backend.model.Pedido;
import cl.levelup.backend.model.PedidoItem;
import cl.levelup.backend.model.Producto;
import cl.levelup.backend.model.Usuario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest(properties = {
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.sql.init.mode=never"
})
class RepositoryMappingTest {
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private BlogRepository blogRepository;

    @Test
    void orderAndProductQueriesPersistSnapshotsAndFindHistory() {
        Usuario usuario = usuarioRepository.saveAndFlush(usuario("cliente@example.com"));
        Producto producto = productoRepository.saveAndFlush(producto("JU001"));

        Pedido pedido = new Pedido(usuario, 20000L);
        pedido.addItem(new PedidoItem("JU001", "Juego", 2, 10000));
        pedido = pedidoRepository.saveAndFlush(pedido);

        assertTrue(pedidoRepository.existsByUsuario_Id(usuario.getId()));
        assertEquals(1, pedidoRepository.findHistoryByUsuarioId(usuario.getId()).size());
        assertEquals("Juego", pedidoRepository.findDetailById(pedido.getId())
                .orElseThrow().getItems().get(0).getNombreProducto());
        assertEquals(1, productoRepository.findAllByCodigoForUpdate(List.of(producto.getCodigo())).size());
    }

    @Test
    void blogSectionsLoadInTheirConfiguredOrder() {
        Blog blog = new Blog("Noticias", "Artículo", "Resumen", "Equipo", null, null, "Intro", null);
        blog.reemplazarSecciones(List.of(
                new BlogSeccion("Primera", "Texto 1"),
                new BlogSeccion("Segunda", "Texto 2")
        ));
        Blog saved = blogRepository.saveAndFlush(blog);

        Blog loaded = blogRepository.findWithSeccionesById(saved.getId()).orElseThrow();

        assertEquals("Primera", loaded.getSecciones().get(0).getTitulo());
        assertEquals("Segunda", loaded.getSecciones().get(1).getTitulo());
        assertEquals(1, blogRepository.findAllWithSecciones().size());
    }

    private Usuario usuario(String email) {
        Usuario usuario = new Usuario();
        usuario.setNombre("Cliente");
        usuario.setEmail(email);
        return usuario;
    }

    private Producto producto(String codigo) {
        Producto producto = new Producto();
        producto.setCodigo(codigo);
        producto.setNombre("Juego");
        producto.setPrecio(10000);
        producto.setStock(5);
        return producto;
    }
}
