package cl.levelup.backend;

import cl.levelup.backend.model.Producto;
import cl.levelup.backend.repository.PedidoRepository;
import cl.levelup.backend.repository.ProductoRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:pedido-integration;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.sql.init.mode=never",
        "app.jwt.secret=0123456789abcdef0123456789abcdef"
})
class PedidoIntegrationTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Test
    void registrationCheckoutAndHistoryWorkTogether() throws Exception {
        MvcResult registro = mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre":"Ana",
                                  "apellido":"Pérez",
                                  "email":"ana@example.com",
                                  "password":"clave-segura-123",
                                  "telefono":"+56912345678",
                                  "region":"RM",
                                  "comuna":"Santiago",
                                  "direccion":"Calle 1"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode sesion = objectMapper.readTree(registro.getResponse().getContentAsString());
        String token = sesion.get("token").asText();
        Long usuarioId = sesion.get("id").asLong();

        mockMvc.perform(post("/api/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre":"Luis",
                                  "apellido":"Pérez",
                                  "email":"luis@example.com",
                                  "password":"clave-segura-123",
                                  "telefono":"+56912345678",
                                  "region":"RM",
                                  "comuna":"Santiago",
                                  "direccion":"Calle 2"
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"luis@example.com\",\"password\":\"clave-segura-123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());

        Producto producto = new Producto();
        producto.setCodigo("JU001");
        producto.setNombre("Juego");
        producto.setPrecio(10000);
        producto.setStock(5);
        productoRepository.saveAndFlush(producto);

        mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"codigo\":\"JU001\",\"cantidad\":3}]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(30000))
                .andExpect(jsonPath("$.items[0].nombre").value("Juego"));

        assertEquals(2, productoRepository.findById("JU001").orElseThrow().getStock());
        assertEquals(1, pedidoRepository.findHistoryByUsuarioId(usuarioId).size());

        mockMvc.perform(get("/api/pedidos")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].total").value(30000));
    }
}
