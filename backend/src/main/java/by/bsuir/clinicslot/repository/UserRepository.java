package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.Role;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByRole(Role role);

    @Query("""
        select u from User u
        left join fetch u.doctor
        left join fetch u.patient
        where u.username = :username
        """)
    Optional<User> findByUsernameWithLinks(@Param("username") String username);

    @Query("""
        select u from User u
        left join fetch u.doctor
        left join fetch u.patient
        where u.id = :id
        """)
    Optional<User> findByIdWithLinks(@Param("id") Long id);
}
