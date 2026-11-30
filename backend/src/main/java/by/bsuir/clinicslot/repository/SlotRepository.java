package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SlotRepository extends JpaRepository<Slot, Long> {

    List<Slot> findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(Long doctorId, Instant from, Instant to);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Slot s where s.id = :id")
    Optional<Slot> findByIdForUpdate(@Param("id") Long id);

    Optional<Slot> findByDoctorIdAndStartAt(Long doctorId, Instant startAt);

    @Query("""
        select s from Slot s
        join fetch s.doctor d
        join fetch d.specialty
        where s.id = :id
        """)
    Optional<Slot> findByIdWithDoctor(@Param("id") Long id);

    long countByDoctorIdAndStartAtBetweenAndStatusNot(Long doctorId, Instant from, Instant to, SlotStatus status);

    long countByDoctorIdAndStartAtBetweenAndStatus(Long doctorId, Instant from, Instant to, SlotStatus status);

    List<Slot> findByDoctorIdAndStartAtBetweenAndStatus(
            Long doctorId, Instant from, Instant to, SlotStatus status);
}
