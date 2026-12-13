package cl.levelup.backend.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record RolRequest(
        @NotBlank @Pattern(regexp = "CLIENTE|VENDEDOR|ADMIN") String rol
) {
}
