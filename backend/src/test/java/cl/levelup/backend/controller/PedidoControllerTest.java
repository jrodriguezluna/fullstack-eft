package cl.levelup.backend.controller;

import cl.levelup.backend.config.SecurityConfiguration;
import cl.levelup.backend.security.JwtTokenService;
import cl.levelup.backend.service.PedidoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PedidoController.class)
@Import({SecurityConfiguration.class, JwtTokenService.class})
@TestPropertySource(properties = "app.jwt.secret=0123456789abcdef0123456789abcdef")
class PedidoControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenService tokenService;

    @MockBean
    private PedidoService pedidoService;

    @Test
    void createsOrderForIdentityInJwt() throws Exception {
        when(pedidoService.crear(eq(7L), any(PedidoRequest.class)))
                .thenReturn(new PedidoResponse(
                        31L,
                        20000L,
                        LocalDateTime.parse("2026-01-02T03:04:05"),
                        List.of(new PedidoItemResponse("JU001", "Juego", 2, 10000))
                ));
        String token = tokenService.generar("7", "CLIENTE");

        mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"codigo\":\"JU001\",\"cantidad\":2}]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(31))
                .andExpect(jsonPath("$.total").value(20000))
                .andExpect(jsonPath("$.items[0].codigo").value("JU001"));

        verify(pedidoService).crear(eq(7L), any(PedidoRequest.class));
    }

    @Test
    void customerCannotListAnotherUsersOrders() throws Exception {
        String token = tokenService.generar("7", "CLIENTE");

        mockMvc.perform(get("/api/pedidos")
                        .param("usuarioId", "8")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        verifyNoInteractions(pedidoService);
    }

    @Test
    void adminCanListAllOrders() throws Exception {
        when(pedidoService.historialTodos()).thenReturn(List.of());
        String token = tokenService.generar("1", "ADMIN");

        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        verify(pedidoService).historialTodos();
    }

    @Test
    void vendedorCanReadAllOrdersButCannotCreateOne() throws Exception {
        when(pedidoService.historialTodos()).thenReturn(List.of());
        when(pedidoService.detalle(31L, null)).thenReturn(new PedidoResponse(
                31L, 20000L, LocalDateTime.parse("2026-01-02T03:04:05"), List.of()
        ));
        String token = tokenService.generar("9", "VENDEDOR");

        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/pedidos/31")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(31));

        mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"codigo\":\"JU001\",\"cantidad\":1}]}"))
                .andExpect(status().isForbidden());

        verify(pedidoService).historialTodos();
        verify(pedidoService).detalle(31L, null);
    }
}
