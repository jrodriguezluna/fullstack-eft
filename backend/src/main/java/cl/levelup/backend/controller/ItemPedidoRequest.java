package cl.levelup.backend.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ItemPedidoRequest(
        @NotBlank @Size(max = 10) String codigo,
        @NotNull @Positive Integer cantidad
) {
}
