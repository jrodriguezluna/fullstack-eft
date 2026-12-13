package cl.levelup.backend.config;

import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crea (o promueve) la cuenta administradora al iniciar el backend.
 * Solo actúa si se definen las variables ADMIN_EMAIL y ADMIN_PASSWORD,
 * así no hay contraseñas escritas en el repositorio.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    public AdminBootstrap(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank()) {
            return;
        }
        String email = adminEmail.strip().toLowerCase();

        usuarioRepository.findByEmailIgnoreCase(email).ifPresentOrElse(
                existente -> {
                    if (!"ADMIN".equals(existente.getRol())) {
                        existente.setRol("ADMIN");
                        usuarioRepository.save(existente);
                    }
                },
                () -> {
                    if (adminPassword == null || adminPassword.length() < 6) {
                        return; // sin contraseña válida no se crea la cuenta
                    }
                    Usuario admin = new Usuario();
                    admin.setNombre("Administrador");
                    admin.setEmail(email);
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    admin.setProveedor("LOCAL");
                    admin.setRol("ADMIN");
                    usuarioRepository.save(admin);
                }
        );
    }
}
