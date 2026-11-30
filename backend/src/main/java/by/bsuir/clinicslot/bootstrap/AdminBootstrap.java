package by.bsuir.clinicslot.bootstrap;

import by.bsuir.clinicslot.config.ClinicSlotProperties;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.Role;
import by.bsuir.clinicslot.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Order(1)
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ClinicSlotProperties properties;

    public AdminBootstrap(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          ClinicSlotProperties properties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByRole(Role.ADMIN)) {
            return;
        }
        String password = properties.getBootstrapAdminPassword();
        if (password == null || password.isBlank()) {
            log.warn("No ADMIN user and BOOTSTRAP_ADMIN_PASSWORD is blank — skip admin bootstrap");
            return;
        }
        User admin = new User();
        admin.setUsername(properties.getBootstrapAdminUsername());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        userRepository.save(admin);
        log.info("Bootstrap ADMIN user created: {}", admin.getUsername());
    }
}
