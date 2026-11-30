package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Specialty;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpecialtyRepository extends JpaRepository<Specialty, Long> {
    List<Specialty> findByActiveTrueOrderByNameAsc();
    Optional<Specialty> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}
