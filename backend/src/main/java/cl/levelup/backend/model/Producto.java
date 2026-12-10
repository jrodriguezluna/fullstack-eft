package cl.levelup.backend.model;

import jakarta.persistence.*;

@Entity
public class Producto {
    @Id
    @Column(length = 10)
    private String codigo;
    @Column(nullable = false)
    private String nombre;
    private String categoria;
    private Integer precio;
    private Integer stock;
    private String imagen;      // ruta, ej: /uploads/JU001.jpg
    @Column(length = 1000)
    private String descripcion;

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }
    public Integer getPrecio() { return precio; }
    public void setPrecio(Integer precio) { this.precio = precio; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public String getImagen() { return imagen; }
    public void setImagen(String imagen) { this.imagen = imagen; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
}
