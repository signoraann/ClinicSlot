package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.enums.CancellationInitiator;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CancellationReasonRepository extends JpaRepository<CancellationReason, Long> {
    List<CancellationReason> findByActiveTrueOrderByNameAsc();
    List<CancellationReason> findByActiveTrueAndInitiatorOrderByNameAsc(CancellationInitiator initiator);
    Optional<CancellationReason> findByNameIgnoreCase(String name);
}
