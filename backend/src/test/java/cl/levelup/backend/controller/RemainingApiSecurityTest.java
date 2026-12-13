package cl.levelup.backend.controller;

import cl.levelup.backend.config.SecurityConfiguration;
import cl.levelup.backend.security.JwtTokenService;
import cl.levelup.backend.service.BlogService;
import cl.levelup.backend.service.ContactoService;
import cl.levelup.backend.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        UsuarioController.class,
        BlogController.class,
        ContactoController.class,
        HealthController.class
})
@Import({SecurityConfiguration.class, JwtTokenService.class})
@TestPropertySource(properties = "app.jwt.secret=0123456789abcdef0123456789abcdef")
class RemainingApiSecurityTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenService tokenService;

    @MockBean
    private UsuarioService usuarioService;

    @MockBean
    private BlogService blogService;

    @MockBean
    private ContactoService contactoService;

    @MockBean
    private JdbcTemplate jdbcTemplate;

    @Test
    void healthAndContactArePublic() throws Exception {
        when(jdbcTemplate.queryForObject("SELECT 1", Integer.class)).thenReturn(1);

        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true));

        mockMvc.perform(post("/api/contacto")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Ana\",\"email\":\"ana@example.com\",\"mensaje\":\"Hola\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ok").value(true));

        verify(contactoService).enviar(any(ContactoRequest.class));
    }

    @Test
    void blogReadsArePublicButWritesRequireAdmin() throws Exception {
        when(blogService.listar()).thenReturn(List.of());
        mockMvc.perform(get("/api/blogs"))
                .andExpect(status().isOk());

        String customerToken = tokenService.generar("7", "CLIENTE");
        mockMvc.perform(post("/api/blogs")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(blogJson()))
                .andExpect(status().isForbidden());

        verify(blogService).listar();
        verify(blogService, never()).crear(any(BlogRequest.class));
    }

    @Test
    void adminCanCreateBlogArticle() throws Exception {
        when(blogService.crear(any(BlogRequest.class))).thenReturn(new BlogResponse(
                12L, "Noticias", "Novedades gamer", "Resumen del artículo", "Equipo Level-Up",
                null, null, "Introducción", List.of(), null,
                LocalDateTime.parse("2026-01-02T03:04:05"),
                LocalDateTime.parse("2026-01-02T03:04:05")
        ));
        String token = tokenService.generar("1", "ADMIN");

        mockMvc.perform(post("/api/blogs")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(blogJson()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(12));

        verify(blogService).crear(any(BlogRequest.class));
    }

    @Test
    void customerCanUpdateOnlyTheirOwnProfile() throws Exception {
        when(usuarioService.modificar(eq(7L), any(UsuarioUpdateRequest.class), eq(false)))
                .thenReturn(new UsuarioResponse(7L, "Ana", "Pérez", "ana@example.com",
                        "LOCAL", null, "RM", "Santiago", "Calle 1", "CLIENTE"));
        String token = tokenService.generar("7", "CLIENTE");

        mockMvc.perform(put("/api/usuarios/7")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(usuarioJson()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("CLIENTE"));

        mockMvc.perform(put("/api/usuarios/8")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(usuarioJson()))
                .andExpect(status().isForbidden());

        verify(usuarioService).modificar(eq(7L), any(UsuarioUpdateRequest.class), eq(false));
    }

    @Test
    void onlyAdminCanListUsers() throws Exception {
        when(usuarioService.listar()).thenReturn(List.of());
        String token = tokenService.generar("1", "ADMIN");

        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        verify(usuarioService).listar();
    }

    @Test
    void adminCanAssignSellerRole() throws Exception {
        when(usuarioService.modificar(eq(7L), any(UsuarioUpdateRequest.class), eq(true)))
                .thenReturn(new UsuarioResponse(7L, "Ana", "Pérez", "ana@example.com",
                        "LOCAL", null, "RM", "Santiago", "Calle 1", "VENDEDOR"));
        String token = tokenService.generar("1", "ADMIN");
        String usuarioConRol = usuarioJson().replace("\"direccion\":\"Calle 1\"", "\"direccion\":\"Calle 1\",\"rol\":\"VENDEDOR\"");

        mockMvc.perform(put("/api/usuarios/7")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(usuarioConRol))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("VENDEDOR"));

        verify(usuarioService).modificar(eq(7L), any(UsuarioUpdateRequest.class), eq(true));
    }

    @Test
    void customerCannotListOrDeleteAccounts() throws Exception {
        String token = tokenService.generar("7", "CLIENTE");

        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/usuarios/8")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        verifyNoInteractions(usuarioService);
    }

    private String blogJson() {
        return """
                {
                  "etiqueta":"Noticias",
                  "titulo":"Novedades gamer",
                  "resumen":"Resumen del artículo",
                  "autor":"Equipo Level-Up",
                  "introduccion":"Introducción",
                  "secciones":[{"titulo":"Detalles","texto":"Contenido"}]
                }
                """;
    }

    private String usuarioJson() {
        return """
                {
                  "nombre":"Ana",
                  "apellido":"Pérez",
                  "email":"ana@example.com",
                  "region":"RM",
                  "comuna":"Santiago",
                  "direccion":"Calle 1"
                }
                """;
    }
}
