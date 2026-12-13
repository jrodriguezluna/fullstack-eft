package cl.levelup.backend.service;

import cl.levelup.backend.controller.BlogRequest;
import cl.levelup.backend.controller.BlogSeccionRequest;
import cl.levelup.backend.model.Blog;
import cl.levelup.backend.repository.BlogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BlogServiceTest {
    @Mock
    private BlogRepository repository;

    @InjectMocks
    private BlogService service;

    @Test
    void createsGamingArticleWithOrderedSections() {
        when(repository.saveAndFlush(any(Blog.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        BlogRequest request = new BlogRequest(
                " Noticias ",
                " Novedades gamer ",
                " Un resumen ",
                " Equipo Level-Up ",
                null,
                null,
                " Introducción ",
                " Consejo ",
                List.of(
                        new BlogSeccionRequest(" Primer tema ", " Detalle uno "),
                        new BlogSeccionRequest(" Segundo tema ", " Detalle dos ")
                )
        );

        var response = service.crear(request);

        assertEquals("Noticias", response.etiqueta());
        assertEquals("Novedades gamer", response.titulo());
        assertEquals(2, response.secciones().size());
        assertEquals(0, response.secciones().get(0).orden());
        assertEquals("Primer tema", response.secciones().get(0).titulo());
        assertEquals("Detalle dos", response.secciones().get(1).texto());
        ArgumentCaptor<Blog> blog = ArgumentCaptor.forClass(Blog.class);
        verify(repository).saveAndFlush(blog.capture());
        assertEquals(1, blog.getValue().getSecciones().get(1).getOrden());
    }
}
