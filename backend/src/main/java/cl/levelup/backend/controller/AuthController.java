package cl.levelup.backend.controller;

import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Login, registro y Google")
public class AuthController {

    public record LoginRequest(String email, String password) {}
    public record RegistroRequest(String nombre, String apellido, String email, String password,
                                  String telefono, String region, String comuna, String direccion) {}
    public record GoogleRequest(String credential) {}

    private final UsuarioRepository repo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final RestClient http = RestClient.create();

    @Value("${google.client-id}")
    private String googleClientId;

    public AuthController(UsuarioRepository repo) { this.repo = repo; }

    private boolean vacio(String s) { return s == null || s.isBlank(); }

    private ResponseEntity<Object> error(int status, String mensaje) {
        return ResponseEntity.status(status).body(Map.of("mensaje", mensaje));
    }

    @Operation(summary = "Registrar usuario con correo y contraseña")
    @PostMapping("/registro")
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
        return ResponseEntity.status(201).body(repo.save(u));
    }

    @Operation(summary = "Iniciar sesión con correo y contraseña")
    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody LoginRequest req) {
        if (req.email() == null || req.password() == null) return error(400, "Ingresa correo y contraseña.");
        return repo.findByEmailIgnoreCase(req.email())
                .filter(u -> u.getPassword() != null && encoder.matches(req.password(), u.getPassword()))
                .<ResponseEntity<Object>>map(ResponseEntity::ok)
                .orElse(error(401, "Correo o contraseña incorrectos."));
    }

    @Operation(summary = "Iniciar sesión con Google", description = "Recibe el ID token (credential) que entrega el botón de Google")
    @PostMapping("/google")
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
        return ResponseEntity.ok(u);
    }
}