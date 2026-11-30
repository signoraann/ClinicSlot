package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Cabinet;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CabinetRepository extends JpaRepository<Cabinet, Long> {
    List<Cabinet> findByActiveTrueOrderByNumberAsc();
    Optional<Cabinet> findByNumber(String number);
    boolean existsByNumber(String number);
}
