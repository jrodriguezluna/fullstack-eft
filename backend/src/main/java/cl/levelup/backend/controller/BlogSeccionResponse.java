package cl.levelup.backend.controller;

import cl.levelup.backend.model.BlogSeccion;

public record BlogSeccionResponse(Long id, Integer orden, String titulo, String texto) {
    static BlogSeccionResponse from(BlogSeccion seccion) {
        return new BlogSeccionResponse(
                seccion.getId(),
                seccion.getOrden(),
                seccion.getTitulo(),
                seccion.getTexto()
        );
    }
}
