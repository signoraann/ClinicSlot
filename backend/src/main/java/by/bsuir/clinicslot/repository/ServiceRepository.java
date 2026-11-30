package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.Service;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByActiveTrueOrderByNameAsc();
    List<Service> findBySpecialtyIdAndActiveTrueOrderByNameAsc(Long specialtyId);

    @Query("select s from Service s join fetch s.specialty where s.id = :id")
    java.util.Optional<Service> findByIdWithSpecialty(@Param("id") Long id);
}
