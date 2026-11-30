package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    @Query("""
        select p from Patient p
        where (:q is null or :q = ''
            or lower(p.lastName) like lower(concat('%', :q, '%'))
            or lower(p.firstName) like lower(concat('%', :q, '%'))
            or lower(coalesce(p.phone, '')) like lower(concat('%', :q, '%')))
          and (:activeOnly = false or p.active = true)
        order by p.lastName, p.firstName
        """)
    Page<Patient> search(@Param("q") String q, @Param("activeOnly") boolean activeOnly, Pageable pageable);
}
