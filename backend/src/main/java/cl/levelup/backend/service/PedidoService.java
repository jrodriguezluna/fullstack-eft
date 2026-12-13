package cl.levelup.backend.service;

import cl.levelup.backend.controller.ItemPedidoRequest;
import cl.levelup.backend.controller.PedidoRequest;
import cl.levelup.backend.controller.PedidoResponse;
import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.model.Pedido;
import cl.levelup.backend.model.PedidoItem;
import cl.levelup.backend.model.Producto;
import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.PedidoRepository;
import cl.levelup.backend.repository.ProductoRepository;
import cl.levelup.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PedidoService {
    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;

    public PedidoService(
            PedidoRepository pedidoRepository,
            ProductoRepository productoRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public PedidoResponse crear(Long usuarioId, PedidoRequest request) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "La cuenta ya no existe"));
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El pedido debe incluir productos");
        }

        Map<String, Long> cantidades = new LinkedHashMap<>();
        try {
            for (ItemPedidoRequest item : request.items()) {
                if (item == null || item.codigo() == null || item.cantidad() == null || item.cantidad() <= 0) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Datos inválidos en los productos del pedido");
                }
                cantidades.merge(item.codigo(), item.cantidad().longValue(), Math::addExact);
            }
        } catch (ArithmeticException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La cantidad solicitada excede el límite permitido");
        }

        List<Producto> encontrados = productoRepository.findAllByCodigoForUpdate(cantidades.keySet());
        Map<String, Producto> productos = encontrados.stream()
                .collect(Collectors.toMap(Producto::getCodigo, producto -> producto));
        Set<String> faltantes = new LinkedHashSet<>(cantidades.keySet());
        faltantes.removeAll(productos.keySet());
        if (!faltantes.isEmpty()) {
            throw new ApiException(HttpStatus.CONFLICT, "Productos no disponibles: " + String.join(", ", faltantes));
        }

        long total = 0;
        List<PedidoItem> lineas = new ArrayList<>();
        for (Map.Entry<String, Long> entry : cantidades.entrySet()) {
            Producto producto = productos.get(entry.getKey());
            long cantidad = entry.getValue();
            if (producto.getPrecio() == null || producto.getPrecio() < 0) {
                throw new ApiException(HttpStatus.CONFLICT, "Producto con precio inválido: " + producto.getNombre());
            }
            if (producto.getStock() == null || producto.getStock() < cantidad) {
                throw new ApiException(HttpStatus.CONFLICT, "Stock insuficiente para: " + producto.getNombre());
            }

            try {
                total = Math.addExact(total, Math.multiplyExact(producto.getPrecio().longValue(), cantidad));
            } catch (ArithmeticException exception) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "El total del pedido excede el límite permitido");
            }
            if (total > Integer.MAX_VALUE) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "El total del pedido excede el límite permitido");
            }
            lineas.add(new PedidoItem(
                    producto.getCodigo(),
                    producto.getNombre(),
                    Math.toIntExact(cantidad),
                    producto.getPrecio()
            ));
        }

        Pedido pedido = new Pedido(usuario, total);
        for (PedidoItem linea : lineas) {
            pedido.addItem(linea);
            Producto producto = productos.get(linea.getCodigoProducto());
            producto.setStock(producto.getStock() - linea.getCantidad());
        }

        return PedidoResponse.from(pedidoRepository.saveAndFlush(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> historial(Long usuarioId) {
        return pedidoRepository.findHistoryByUsuarioId(usuarioId).stream()
                .map(PedidoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> historialTodos() {
        return pedidoRepository.findAllWithItems().stream()
                .map(PedidoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse detalle(Long pedidoId, Long usuarioId) {
        Pedido pedido = pedidoRepository.findDetailById(pedidoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        if (usuarioId != null && !pedido.getUsuario().getId().equals(usuarioId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "No puedes acceder a pedidos de otra cuenta");
        }
        return PedidoResponse.from(pedido);
    }
}
