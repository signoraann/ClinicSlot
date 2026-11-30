package by.bsuir.clinicslot.security;

import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.Role;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class ClinicUserDetails implements UserDetails {

    private final Long id;
    private final String username;
    private final String passwordHash;
    private final Role role;
    private final boolean enabled;
    private final Long doctorId;
    private final Long patientId;

    public ClinicUserDetails(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.passwordHash = user.getPasswordHash();
        this.role = user.getRole();
        this.enabled = user.isEnabled();
        this.doctorId = user.getDoctor() != null ? user.getDoctor().getId() : null;
        this.patientId = user.getPatient() != null ? user.getPatient().getId() : null;
    }

    public Long getId() { return id; }
    public Role getRole() { return role; }
    public Long getDoctorId() { return doctorId; }
    public Long getPatientId() { return patientId; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return username; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return true; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return enabled; }
}
