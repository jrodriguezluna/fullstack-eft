package cl.levelup.backend.controller;

import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.service.PedidoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {
    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crear(
            @Valid @RequestBody PedidoRequest request,
            Authentication authentication
    ) {
        PedidoResponse pedido = service.crear(usuarioAutenticado(authentication), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(pedido);
    }

    @GetMapping
    public List<PedidoResponse> historial(
            @RequestParam(required = false) Long usuarioId,
            Authentication authentication
    ) {
        Long solicitanteId = usuarioAutenticado(authentication);
        if (puedeVerTodosLosPedidos(authentication)) {
            return usuarioId == null ? service.historialTodos() : service.historial(usuarioId);
        }
        if (usuarioId != null && !usuarioId.equals(solicitanteId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No puedes acceder a pedidos de otra cuenta");
        }
        return service.historial(solicitanteId);
    }

    @GetMapping("/{id}")
    public PedidoResponse detalle(@PathVariable Long id, Authentication authentication) {
        Long propietarioId = puedeVerTodosLosPedidos(authentication) ? null : usuarioAutenticado(authentication);
        return service.detalle(id, propietarioId);
    }

    private Long usuarioAutenticado(Authentication authentication) {
        try {
            return Long.valueOf(authentication.getName());
        } catch (NumberFormatException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Identidad de usuario inválida");
        }
    }

    private boolean esAdmin(Authentication authentication) {
        return authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }

    private boolean puedeVerTodosLosPedidos(Authentication authentication) {
        return esAdmin(authentication)
                || authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_VENDEDOR"));
    }
}
