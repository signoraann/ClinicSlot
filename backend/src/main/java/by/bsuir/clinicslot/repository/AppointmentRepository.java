package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    Optional<Appointment> findBySlotIdAndStatusIn(Long slotId, Collection<AppointmentStatus> statuses);

    List<Appointment> findByRescheduledFromId(Long rescheduledFromId);

    boolean existsByRescheduledFromId(Long rescheduledFromId);

    @Query("""
        select a from Appointment a
        join fetch a.slot s
        join fetch a.patient
        join fetch a.doctor
        join fetch a.service
        where a.id = :id
        """)
    Optional<Appointment> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        select a from Appointment a
        join a.slot s
        where a.patient.id = :patientId
          and a.status in :statuses
          and s.startAt < :end
          and s.endAt > :start
        """)
    List<Appointment> findOverlappingActive(
            @Param("patientId") Long patientId,
            @Param("start") Instant start,
            @Param("end") Instant end,
            @Param("statuses") Collection<AppointmentStatus> statuses);

    @Query("""
        select count(a) from Appointment a
        join a.slot s
        where a.patient.id = :patientId
          and a.status in :statuses
          and s.startAt >= :from
        """)
    long countActiveFuture(
            @Param("patientId") Long patientId,
            @Param("from") Instant from,
            @Param("statuses") Collection<AppointmentStatus> statuses);

    @Query("""
        select a from Appointment a
        join fetch a.slot s
        join fetch a.patient p
        join fetch a.doctor d
        join fetch a.service svc
        where (:patientId is null or a.patient.id = :patientId)
          and (:doctorId is null or a.doctor.id = :doctorId)
          and (:status is null or a.status = :status)
          and s.startAt >= :from and s.startAt < :to
        order by s.startAt
        """)
    Page<Appointment> search(
            @Param("patientId") Long patientId,
            @Param("doctorId") Long doctorId,
            @Param("status") AppointmentStatus status,
            @Param("from") Instant from,
            @Param("to") Instant to,
            Pageable pageable);

    @Query("""
        select a from Appointment a
        join fetch a.slot s
        where a.doctor.id = :doctorId
          and a.status in :statuses
          and s.startAt >= :from and s.startAt < :to
        """)
    List<Appointment> findActiveForDoctorInRange(
            @Param("doctorId") Long doctorId,
            @Param("from") Instant from,
            @Param("to") Instant to,
            @Param("statuses") Collection<AppointmentStatus> statuses);

    @Query(value = """
        select a.* from appointment a
        join slot s on s.id = a.slot_id
        where s.start_at >= :from and s.start_at < :to
          and not (
            a.status = 'CANCELLED'
            and exists (
              select 1 from appointment child
              where child.rescheduled_from_id = a.id
            )
          )
        """, nativeQuery = true)
    List<Appointment> findForAnalyticsPeriod(@Param("from") Instant from, @Param("to") Instant to);

    @Query("""
        select distinct a from Appointment a
        join fetch a.slot s
        left join fetch a.cancellationReason
        join fetch a.doctor d
        join fetch d.specialty
        join fetch a.service
        join fetch a.patient
        where s.startAt >= :from and s.startAt < :to
          and (
            a.status <> :cancelled
            or not exists (select 1 from Appointment c where c.rescheduledFrom = a)
          )
        """)
    List<Appointment> findAnalyticsAppointments(
            @Param("from") Instant from,
            @Param("to") Instant to,
            @Param("cancelled") AppointmentStatus cancelled);

    default List<Appointment> findAnalyticsAppointments(Instant from, Instant to) {
        return findAnalyticsAppointments(from, to, AppointmentStatus.CANCELLED);
    }
}
