package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.DoctorScheduleRule;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DoctorScheduleRuleRepository extends JpaRepository<DoctorScheduleRule, Long> {

    List<DoctorScheduleRule> findByDoctorIdOrderByWeekdayAscStartTimeAsc(Long doctorId);

    @Query("""
        select r from DoctorScheduleRule r
        where r.doctor.id = :doctorId
          and r.validFrom <= :to
          and (r.validTo is null or r.validTo >= :from)
        """)
    List<DoctorScheduleRule> findActiveForPeriod(
            @Param("doctorId") Long doctorId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);
}
