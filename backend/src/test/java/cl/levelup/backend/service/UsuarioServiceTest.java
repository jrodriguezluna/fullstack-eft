package cl.levelup.backend.service;

import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.controller.UsuarioUpdateRequest;
import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.PedidoRepository;
import cl.levelup.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {
    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UsuarioService service;

    @Test
    void customerCannotPromoteTheirOwnAccount() {
        Usuario usuario = new Usuario();
        usuario.setEmail("ana@example.com");
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(usuarioRepository.findByEmailIgnoreCase("ana@example.com")).thenReturn(Optional.empty());

        ApiException error = assertThrows(
                ApiException.class,
                () -> service.modificar(7L, requestWithRole("ADMIN"), false)
        );

        assertEquals(HttpStatus.FORBIDDEN, error.getStatus());
        verify(usuarioRepository, never()).saveAndFlush(any());
    }

    @Test
    void adminCanAssignSellerRole() {
        Usuario usuario = new Usuario();
        usuario.setEmail("ana@example.com");
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(usuarioRepository.findByEmailIgnoreCase("ana@example.com")).thenReturn(Optional.empty());
        when(usuarioRepository.saveAndFlush(usuario)).thenReturn(usuario);

        var response = service.modificar(7L, requestWithRole("VENDEDOR"), true);

        assertEquals("VENDEDOR", response.rol());
    }

    @Test
    void accountWithOrdersCannotBeDeleted() {
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(new Usuario()));
        when(pedidoRepository.existsByUsuario_Id(7L)).thenReturn(true);

        ApiException error = assertThrows(ApiException.class, () -> service.eliminar(7L));

        assertEquals(HttpStatus.CONFLICT, error.getStatus());
        verify(usuarioRepository, never()).delete(any(Usuario.class));
    }

    private UsuarioUpdateRequest requestWithRole(String rol) {
        return new UsuarioUpdateRequest(
                "Ana", "Pérez", "ana@example.com", null,
                "RM", "Santiago", "Calle 1", rol, null
        );
    }
}
