package cl.levelup.backend.controller;

import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {
    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioResponse> listar() {
        return service.listar();
    }

    @PutMapping("/{id}")
    public UsuarioResponse modificar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioUpdateRequest request,
            Authentication authentication
    ) {
        boolean esAdmin = esAdmin(authentication);
        if (!esAdmin && !authentication.getName().equals(String.valueOf(id))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No puedes modificar otra cuenta");
        }
        return service.modificar(id, request, esAdmin);
    }

    @PatchMapping("/{id}/rol")
    public UsuarioResponse cambiarRol(
            @PathVariable Long id,
            @Valid @RequestBody RolRequest request,
            Authentication authentication
    ) {
        if (authentication.getName().equals(String.valueOf(id))) {
            throw new ApiException(HttpStatus.CONFLICT, "No puedes cambiar el rol de tu propia cuenta");
        }
        return service.cambiarRol(id, request.rol());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id, Authentication authentication) {
        if (authentication.getName().equals(String.valueOf(id))) {
            throw new ApiException(HttpStatus.CONFLICT, "No puedes eliminar tu propia cuenta");
        }
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private boolean esAdmin(Authentication authentication) {
        return authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }
}
