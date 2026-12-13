package cl.levelup.backend.controller;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UsuarioUpdateRequest(
        @NotBlank @Size(max = 100) String nombre,
        @Size(max = 100) String apellido,
        @NotBlank @Email @Size(max = 120) String email,
        @Size(max = 20) String telefono,
        @NotBlank @Size(max = 100) String region,
        @NotBlank @Size(max = 100) String comuna,
        @NotBlank @Size(max = 200) String direccion,
        @Pattern(regexp = "CLIENTE|VENDEDOR|ADMIN") String rol,
        @Size(min = 6, max = 72) String password
) {
}
