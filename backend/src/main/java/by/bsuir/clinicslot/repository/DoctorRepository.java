package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Doctor;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    @Query("""
        select d from Doctor d
        join fetch d.specialty
        left join fetch d.cabinet
        where d.id = :id
        """)
    Optional<Doctor> findByIdWithDetails(@Param("id") Long id);

    @Query("""
        select d from Doctor d
        join fetch d.specialty
        left join fetch d.cabinet
        where (:activeOnly = false or d.active = true)
          and (:specialtyId is null or d.specialty.id = :specialtyId)
        order by d.lastName, d.firstName
        """)
    List<Doctor> findCatalog(@Param("specialtyId") Long specialtyId, @Param("activeOnly") boolean activeOnly);

    List<Doctor> findByActiveTrue();
}
