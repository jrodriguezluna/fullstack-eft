package cl.levelup.backend.config;

import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.UsuarioRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("local")
public class LocalDevelopmentAccounts implements ApplicationRunner {
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public LocalDevelopmentAccounts(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        crearSiNoExiste("Admin local", "admin@test.cl", "admin123", "ADMIN");
        crearSiNoExiste("Vendedor local", "vendedor@test.cl", "venta123", "VENDEDOR");
    }

    private void crearSiNoExiste(String nombre, String email, String password, String rol) {
        if (usuarioRepository.findByEmailIgnoreCase(email).isPresent()) {
            return;
        }

        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setProveedor("LOCAL");
        usuario.setRol(rol);
        usuarioRepository.save(usuario);
    }
}
