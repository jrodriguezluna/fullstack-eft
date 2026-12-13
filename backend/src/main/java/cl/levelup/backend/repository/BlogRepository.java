package cl.levelup.backend.repository;

import cl.levelup.backend.model.Blog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BlogRepository extends JpaRepository<Blog, Long> {
    @Query("""
            select distinct b from Blog b
            left join fetch b.secciones
            order by b.id asc
            """)
    List<Blog> findAllWithSecciones();

    @Query("""
            select distinct b from Blog b
            left join fetch b.secciones
            where b.id = :id
            """)
    Optional<Blog> findWithSeccionesById(@Param("id") Long id);
}
