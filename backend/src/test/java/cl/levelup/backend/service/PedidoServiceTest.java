package cl.levelup.backend.service;

import cl.levelup.backend.controller.ItemPedidoRequest;
import cl.levelup.backend.controller.PedidoRequest;
import cl.levelup.backend.common.ApiException;
import cl.levelup.backend.model.Producto;
import cl.levelup.backend.model.Usuario;
import cl.levelup.backend.repository.PedidoRepository;
import cl.levelup.backend.repository.ProductoRepository;
import cl.levelup.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {
    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private ProductoRepository productoRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private PedidoService service;

    @Test
    void createsOrderUsingDatabasePricesAndDecrementsStockOncePerProduct() {
        Usuario usuario = new Usuario();
        Producto producto = producto("JU001", "Juego", 10000, 8);
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(productoRepository.findAllByCodigoForUpdate(anyCollection())).thenReturn(List.of(producto));
        when(pedidoRepository.saveAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        PedidoRequest request = new PedidoRequest(List.of(
                new ItemPedidoRequest("JU001", 2),
                new ItemPedidoRequest("JU001", 1)
        ));

        var response = service.crear(7L, request);

        assertEquals(30000L, response.total());
        assertEquals(5, producto.getStock());
        assertEquals(1, response.items().size());
        assertEquals(3, response.items().get(0).cantidad());
        assertEquals(10000, response.items().get(0).precioUnit());
        ArgumentCaptor<cl.levelup.backend.model.Pedido> pedido = ArgumentCaptor.forClass(cl.levelup.backend.model.Pedido.class);
        verify(pedidoRepository).saveAndFlush(pedido.capture());
        assertEquals(usuario, pedido.getValue().getUsuario());
    }

    @Test
    void insufficientStockDoesNotSaveOrderOrChangeStock() {
        Usuario usuario = new Usuario();
        Producto producto = producto("JU001", "Juego", 10000, 2);
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(productoRepository.findAllByCodigoForUpdate(anyCollection())).thenReturn(List.of(producto));
        PedidoRequest request = new PedidoRequest(List.of(new ItemPedidoRequest("JU001", 3)));

        assertThrows(ApiException.class, () -> service.crear(7L, request));

        assertEquals(2, producto.getStock());
        verify(pedidoRepository, never()).saveAndFlush(any());
    }

    @Test
    void totalAboveIntegerLimitDoesNotCreateOrderOrDecrementStock() {
        Usuario usuario = new Usuario();
        Producto producto = producto("JU001", "Juego", Integer.MAX_VALUE, 2);
        when(usuarioRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(productoRepository.findAllByCodigoForUpdate(anyCollection())).thenReturn(List.of(producto));
        PedidoRequest request = new PedidoRequest(List.of(new ItemPedidoRequest("JU001", 2)));

        assertThrows(ApiException.class, () -> service.crear(7L, request));

        assertEquals(2, producto.getStock());
        verify(pedidoRepository, never()).saveAndFlush(any());
    }

    private Producto producto(String codigo, String nombre, Integer precio, Integer stock) {
        Producto producto = new Producto();
        producto.setCodigo(codigo);
        producto.setNombre(nombre);
        producto.setPrecio(precio);
        producto.setStock(stock);
        return producto;
    }
}
