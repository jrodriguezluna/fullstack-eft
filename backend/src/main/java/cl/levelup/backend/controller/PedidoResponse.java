package cl.levelup.backend.controller;

import cl.levelup.backend.model.Pedido;

import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(Long id, Long total, LocalDateTime fecha, List<PedidoItemResponse> items) {
    public static PedidoResponse from(Pedido pedido) {
        List<PedidoItemResponse> items = pedido.getItems().stream()
                .map(item -> new PedidoItemResponse(
                        item.getCodigoProducto(),
                        item.getNombreProducto(),
                        item.getCantidad(),
                        item.getPrecioUnit()
                ))
                .toList();
        return new PedidoResponse(pedido.getId(), pedido.getTotal(), pedido.getCreadoEn(), items);
    }
}
