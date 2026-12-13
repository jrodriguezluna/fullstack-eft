package cl.levelup.backend.repository;

import cl.levelup.backend.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    boolean existsByUsuario_Id(Long usuarioId);

    @Query("""
            select distinct p from Pedido p
            left join fetch p.items
            where p.usuario.id = :usuarioId
            order by p.creadoEn desc, p.id desc
            """)
    List<Pedido> findHistoryByUsuarioId(@Param("usuarioId") Long usuarioId);

    @Query("""
            select distinct p from Pedido p
            left join fetch p.items
            order by p.creadoEn desc, p.id desc
            """)
    List<Pedido> findAllWithItems();

    @Query("""
            select distinct p from Pedido p
            left join fetch p.items
            where p.id = :pedidoId
            """)
    Optional<Pedido> findDetailById(@Param("pedidoId") Long pedidoId);
}
