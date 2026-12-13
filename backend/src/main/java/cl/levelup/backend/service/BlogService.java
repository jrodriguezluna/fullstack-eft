package cl.levelup.backend.service;

import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.controller.BlogRequest;
import cl.levelup.backend.controller.BlogResponse;
import cl.levelup.backend.controller.BlogSeccionRequest;
import cl.levelup.backend.model.Blog;
import cl.levelup.backend.model.BlogSeccion;
import cl.levelup.backend.repository.BlogRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BlogService {
    private final BlogRepository repository;

    public BlogService(BlogRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<BlogResponse> listar() {
        return repository.findAllWithSecciones().stream()
                .map(BlogResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BlogResponse obtener(Long id) {
        return BlogResponse.from(buscar(id));
    }

    @Transactional
    public BlogResponse crear(BlogRequest request) {
        Blog blog = new Blog(
                limpiar(request.etiqueta()),
                limpiar(request.titulo()),
                limpiar(request.resumen()),
                limpiar(request.autor()),
                normalizarOpcional(request.imagen()),
                normalizarOpcional(request.textoAlternativo()),
                limpiar(request.introduccion()),
                normalizarOpcional(request.consejo())
        );
        blog.reemplazarSecciones(mapearSecciones(request.secciones()));
        return BlogResponse.from(repository.saveAndFlush(blog));
    }

    @Transactional
    public BlogResponse actualizar(Long id, BlogRequest request) {
        Blog blog = buscar(id);
        blog.actualizar(
                limpiar(request.etiqueta()),
                limpiar(request.titulo()),
                limpiar(request.resumen()),
                limpiar(request.autor()),
                normalizarOpcional(request.imagen()),
                normalizarOpcional(request.textoAlternativo()),
                limpiar(request.introduccion()),
                normalizarOpcional(request.consejo())
        );
        blog.reemplazarSecciones(mapearSecciones(request.secciones()));
        return BlogResponse.from(repository.saveAndFlush(blog));
    }

    @Transactional
    public void eliminar(Long id) {
        repository.delete(buscar(id));
        repository.flush();
    }

    private Blog buscar(Long id) {
        return repository.findWithSeccionesById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Artículo no encontrado"));
    }

    private List<BlogSeccion> mapearSecciones(List<BlogSeccionRequest> secciones) {
        return secciones.stream()
                .map(seccion -> new BlogSeccion(limpiar(seccion.titulo()), limpiar(seccion.texto())))
                .toList();
    }

    private String limpiar(String valor) {
        return valor.strip();
    }

    private String normalizarOpcional(String valor) {
        if (valor == null) {
            return null;
        }
        String limpio = valor.strip();
        return limpio.isEmpty() ? null : limpio;
    }
}
