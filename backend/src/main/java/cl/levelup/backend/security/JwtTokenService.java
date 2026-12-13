package cl.levelup.backend.security;

import cl.levelup.backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Set;

@Service
public class JwtTokenService {
    private static final Duration TOKEN_LIFETIME = Duration.ofHours(12);
    private static final Set<String> ROLES = Set.of("CLIENTE", "VENDEDOR", "ADMIN");

    private final SecretKey signingKey;

    public JwtTokenService(@Value("${app.jwt.secret}") String secret) {
        byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < 32) {
            throw new IllegalArgumentException("JWT_SECRET debe tener al menos 32 bytes.");
        }
        this.signingKey = Keys.hmacShaKeyFor(secretBytes);
    }

    public String generar(Usuario usuario) {
        return generar(String.valueOf(usuario.getId()), usuario.getRol());
    }

    public String generar(String subject, String rol) {
        if (subject == null || subject.isBlank() || rol == null || !ROLES.contains(rol)) {
            throw new IllegalArgumentException("No se puede emitir un token con identidad o rol inválido.");
        }
        Instant ahora = Instant.now();
        return Jwts.builder()
                .subject(subject)
                .claim("rol", rol)
                .issuedAt(java.util.Date.from(ahora))
                .expiration(java.util.Date.from(ahora.plus(TOKEN_LIFETIME)))
                .signWith(signingKey)
                .compact();
    }

    public Claims validar(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
