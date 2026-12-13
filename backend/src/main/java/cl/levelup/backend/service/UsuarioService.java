package cl.levelup.backend.service;

import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.controller.UsuarioResponse;
import cl.levelup.backend.controller.UsuarioUpdateRequest;
import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.PedidoRepository;
import cl.levelup.backend.repository.UsuarioRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;
    private final PedidoRepository pedidoRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PedidoRepository pedidoRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.pedidoRepository = pedidoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(UsuarioResponse::from)
                .toList();
    }

    @Transactional
    public UsuarioResponse modificar(Long id, UsuarioUpdateRequest request, boolean esAdmin) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        String email = request.email().strip().toLowerCase(Locale.ROOT);

        usuarioRepository.findByEmailIgnoreCase(email)
                .filter(otro -> !otro.getId().equals(id))
                .ifPresent(otro -> {
                    throw new ApiException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
                });
        if (!esAdmin && request.rol() != null && !request.rol().equals(usuario.getRol())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No puedes cambiar el rol de tu cuenta");
        }

        usuario.setNombre(request.nombre().strip());
        usuario.setApellido(normalizarOpcional(request.apellido()));
        usuario.setEmail(email);
        usuario.setTelefono(normalizarOpcional(request.telefono()));
        usuario.setRegion(request.region().strip());
        usuario.setComuna(request.comuna().strip());
        usuario.setDireccion(request.direccion().strip());
        if (esAdmin && request.rol() != null) {
            usuario.setRol(request.rol());
        }
        if (request.password() != null) {
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }

        try {
            return UsuarioResponse.from(usuarioRepository.saveAndFlush(usuario));
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo");
        }
    }

    @Transactional
    public UsuarioResponse cambiarRol(Long id, String rol) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        usuario.setRol(rol);
        return UsuarioResponse.from(usuarioRepository.saveAndFlush(usuario));
    }

    @Transactional
    public void eliminar(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (pedidoRepository.existsByUsuario_Id(id)) {
            throw new ApiException(HttpStatus.CONFLICT, "No se puede eliminar una cuenta con pedidos asociados");
        }
        try {
            usuarioRepository.delete(usuario);
            usuarioRepository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw new ApiException(HttpStatus.CONFLICT, "No se puede eliminar una cuenta con pedidos asociados");
        }
    }

    private String normalizarOpcional(String valor) {
        if (valor == null) {
            return null;
        }
        String limpio = valor.strip();
        return limpio.isEmpty() ? null : limpio;
    }
}
