package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.ScheduleException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScheduleExceptionRepository extends JpaRepository<ScheduleException, Long> {

    List<ScheduleException> findByDoctorIdAndDateBetween(Long doctorId, LocalDate from, LocalDate to);

    Optional<ScheduleException> findByDoctorIdAndDate(Long doctorId, LocalDate date);

    List<ScheduleException> findByDoctorIdOrderByDateAsc(Long doctorId);
}
