package cl.levelup.backend.controller;

import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.UsuarioRepository;
import cl.levelup.backend.security.JwtTokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@Tag(name = "Autenticación", description = "Login, registro y Google")
public class AuthController {

    public record LoginRequest(String email, String password) {}
    public record RegistroRequest(String nombre, String apellido, String email, String password,
                                  String telefono, String region, String comuna, String direccion) {}
    public record GoogleRequest(String credential) {}
    public record AuthResponse(Long id, String nombre, String email, String proveedor, String apellido,
                               String telefono, String region, String comuna, String direccion,
                               String rol, String token) {}

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;
    private final JwtTokenService tokenService;
    private final RestClient http = RestClient.create();

    @Value("${google.client-id}")
    private String googleClientId;

    public AuthController(UsuarioRepository repo, PasswordEncoder encoder, JwtTokenService tokenService) {
        this.repo = repo;
        this.encoder = encoder;
        this.tokenService = tokenService;
    }

    private boolean vacio(String s) { return s == null || s.isBlank(); }

    private ResponseEntity<Object> error(int status, String mensaje) {
        return ResponseEntity.status(status).body(Map.of("mensaje", mensaje));
    }

    @Operation(summary = "Registrar usuario con correo y contraseña")
    @PostMapping({"/api/auth/registro", "/api/registro"})
    public ResponseEntity<Object> registro(@RequestBody RegistroRequest req) {
        if (vacio(req.nombre()) || vacio(req.apellido()) || vacio(req.email()) || vacio(req.telefono())
                || vacio(req.region()) || vacio(req.comuna()) || vacio(req.direccion()))
            return error(400, "Completa todos los campos.");
        if (req.password() == null || req.password().length() < 6)
            return error(400, "La contraseña debe tener al menos 6 caracteres.");
        if (repo.findByEmailIgnoreCase(req.email()).isPresent())
            return error(409, "Ya existe una cuenta con ese correo.");

        Usuario u = new Usuario();
        u.setNombre(req.nombre().trim());
        u.setEmail(req.email().trim().toLowerCase());
        u.setPassword(encoder.encode(req.password()));
        u.setProveedor("LOCAL");
        u.setApellido(req.apellido().trim());
        u.setTelefono(req.telefono().trim());
        u.setRegion(req.region());
        u.setComuna(req.comuna());
        u.setDireccion(req.direccion().trim());
        return ResponseEntity.status(201).body(crearSesion(repo.save(u)));
    }

    @Operation(summary = "Iniciar sesión con correo y contraseña")
    @PostMapping({"/api/auth/login", "/api/login"})
    public ResponseEntity<Object> login(@RequestBody LoginRequest req) {
        if (req.email() == null || req.password() == null) return error(400, "Ingresa correo y contraseña.");
        var usuario = repo.findByEmailIgnoreCase(req.email())
                .filter(u -> u.getPassword() != null && encoder.matches(req.password(), u.getPassword()))
                .orElse(null);
        if (usuario == null) return error(401, "Correo o contraseña incorrectos.");
        return ResponseEntity.ok(crearSesion(usuario));
    }

    @Operation(summary = "Iniciar sesión con Google", description = "Recibe el ID token (credential) que entrega el botón de Google")
    @PostMapping("/api/auth/google")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Object> google(@RequestBody GoogleRequest req) {
        if (googleClientId == null || googleClientId.isBlank())
            return error(500, "Falta configurar google.client-id en el backend.");

        Map<String, Object> info;
        try {
            // Google valida la firma y la expiración del token
            info = http.get()
                    .uri("https://oauth2.googleapis.com/tokeninfo?id_token={t}", req.credential())
                    .retrieve().body(Map.class);
        } catch (Exception e) {
            return error(401, "Token de Google inválido.");
        }
        if (info == null || !googleClientId.equals(info.get("aud")) || !"true".equals(String.valueOf(info.get("email_verified"))))
            return error(401, "Token de Google inválido.");

        String email = String.valueOf(info.get("email")).toLowerCase();
        String nombre = info.get("name") != null ? String.valueOf(info.get("name")) : email;

        Usuario u = repo.findByEmailIgnoreCase(email).orElseGet(() -> {
            Usuario nuevo = new Usuario();
            nuevo.setEmail(email);
            nuevo.setNombre(nombre);
            nuevo.setProveedor("GOOGLE");
            return repo.save(nuevo);
        });
        return ResponseEntity.ok(crearSesion(u));
    }

    private AuthResponse crearSesion(Usuario usuario) {
        return new AuthResponse(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getEmail(),
                usuario.getProveedor(),
                usuario.getApellido(),
                usuario.getTelefono(),
                usuario.getRegion(),
                usuario.getComuna(),
                usuario.getDireccion(),
                usuario.getRol(),
                tokenService.generar(usuario)
        );
    }
}