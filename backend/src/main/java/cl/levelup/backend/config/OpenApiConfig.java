package cl.levelup.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI levelUpOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("Level-Up Gamer API")
                .description("API de catálogo, cuentas, pedidos, artículos y contacto de Level-Up Gamer")
                .version("1.0"));
    }
}
