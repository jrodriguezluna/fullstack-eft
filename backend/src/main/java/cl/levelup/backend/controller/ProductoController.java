package cl.levelup.backend.controller;

import cl.levelup.backend.model.Producto;
import cl.levelup.backend.repository.ProductoRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;

@RestController
@RequestMapping("/api/productos")
@Tag(name = "Productos", description = "Catálogo de la tienda")
public class ProductoController {
    private final ProductoRepository repo;

    @Value("${app.uploads.dir}")
    private String uploadsDir;

    public ProductoController(ProductoRepository repo) { this.repo = repo; }

    @Operation(summary = "Listar todos los productos")
    @GetMapping
    public List<Producto> listar() { return repo.findAll(); }

    @Operation(summary = "Obtener un producto por su código")
    @ApiResponse(responseCode = "200", description = "Producto encontrado")
    @ApiResponse(responseCode = "404", description = "No existe")
    @GetMapping("/{codigo}")
    public ResponseEntity<Producto> obtener(@PathVariable String codigo) {
        return repo.findById(codigo).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Crear un producto")
    @ApiResponse(responseCode = "201", description = "Creado")
    @ApiResponse(responseCode = "409", description = "El código ya existe o viene vacío")
    @PostMapping
    public ResponseEntity<Producto> crear(@RequestBody Producto p) {
        if (p.getCodigo() == null || repo.existsById(p.getCodigo())) return ResponseEntity.status(409).build();
        return ResponseEntity.status(201).body(repo.save(p));
    }

    @Operation(summary = "Editar un producto", description = "Si no se envía imagen, se conserva la actual")
    @ApiResponse(responseCode = "200", description = "Actualizado")
    @ApiResponse(responseCode = "404", description = "No existe")
    @PutMapping("/{codigo}")
    public ResponseEntity<Producto> actualizar(@PathVariable String codigo, @RequestBody Producto p) {
        return repo.findById(codigo).map(actual -> {
            p.setCodigo(codigo);
            if (p.getImagen() == null) p.setImagen(actual.getImagen());
            return ResponseEntity.ok(repo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Eliminar un producto")
    @ApiResponse(responseCode = "204", description = "Eliminado")
    @ApiResponse(responseCode = "404", description = "No existe")
    @DeleteMapping("/{codigo}")
    public ResponseEntity<Void> eliminar(@PathVariable String codigo) {
        if (!repo.existsById(codigo)) return ResponseEntity.notFound().build();
        repo.deleteById(codigo);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Subir la imagen de un producto", description = "Acepta jpg, png o webp (máx. 5 MB)")
    @ApiResponse(responseCode = "200", description = "Imagen guardada")
    @ApiResponse(responseCode = "400", description = "El archivo no es una imagen")
    @ApiResponse(responseCode = "404", description = "No existe el producto")
    @PostMapping(value = "/{codigo}/imagen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Producto> subirImagen(@PathVariable String codigo,
                                               @RequestParam("archivo") MultipartFile archivo) throws IOException {
        Producto p = repo.findById(codigo).orElse(null);
        if (p == null) return ResponseEntity.notFound().build();
        if (archivo.isEmpty() || archivo.getContentType() == null || !archivo.getContentType().startsWith("image/"))
            return ResponseEntity.badRequest().build();

        String original = archivo.getOriginalFilename();
        String ext = (original != null && original.contains(".")) ? original.substring(original.lastIndexOf('.')) : ".jpg";
        String nombre = codigo + ext;

        Path carpeta = Paths.get(uploadsDir);
        Files.createDirectories(carpeta);
        Files.copy(archivo.getInputStream(), carpeta.resolve(nombre), StandardCopyOption.REPLACE_EXISTING);

        p.setImagen("/uploads/" + nombre);
        return ResponseEntity.ok(repo.save(p));
    }
}
