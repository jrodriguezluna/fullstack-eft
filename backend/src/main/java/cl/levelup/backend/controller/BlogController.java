package cl.levelup.backend.controller;

import cl.levelup.backend.service.BlogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import cl.levelup.backend.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

import java.util.List;

@RestController
@RequestMapping("/api/blogs")
public class BlogController {
    private final BlogService service;

    private static final Map<String, String> EXTENSIONES = Map.of(
        "image/jpeg", ".jpg", "image/png", ".png", "image/webp", ".webp", "image/gif", ".gif");

    @Value("${app.uploads.dir:uploads}")
    private String uploadsDir;

    public BlogController(BlogService service) {
        this.service = service;
    }

    @GetMapping
    public List<BlogResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public BlogResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    public ResponseEntity<BlogResponse> crear(@Valid @RequestBody BlogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(request));
    }

    @PostMapping(value = "/imagen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> subirImagen(@RequestParam("archivo") MultipartFile archivo) throws IOException {
        String extension = archivo.getContentType() == null ? null : EXTENSIONES.get(archivo.getContentType());
        if (archivo.isEmpty() || extension == null) {
         throw new ApiException(HttpStatus.BAD_REQUEST, "El archivo debe ser una imagen JPG, PNG, WEBP o GIF");
        }
        Path carpeta = Paths.get(uploadsDir);
        Files.createDirectories(carpeta);
        String nombre = "blog-" + UUID.randomUUID() + extension;
        Files.copy(archivo.getInputStream(), carpeta.resolve(nombre));
        return Map.of("url", "/uploads/" + nombre);
    }

    @PutMapping("/{id}")
    public BlogResponse actualizar(@PathVariable Long id, @Valid @RequestBody BlogRequest request) {
        return service.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
