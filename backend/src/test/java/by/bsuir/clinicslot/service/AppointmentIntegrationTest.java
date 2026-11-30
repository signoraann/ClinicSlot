package by.bsuir.clinicslot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.Service;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.Specialty;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.CreatedChannel;
import by.bsuir.clinicslot.domain.enums.Role;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.ServiceRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.repository.SpecialtyRepository;
import by.bsuir.clinicslot.repository.UserRepository;
import by.bsuir.clinicslot.security.ClinicUserDetails;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@SpringBootTest
@Testcontainers(disabledWithoutDocker = true)
class AppointmentIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:17-alpine")
            .withDatabaseName("clinicslot")
            .withUsername("clinicslot")
            .withPassword("clinicslot");

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("clinicslot.bootstrap-admin-password", () -> "");
    }

    @Autowired AppointmentService appointmentService;
    @Autowired SpecialtyRepository specialtyRepository;
    @Autowired DoctorRepository doctorRepository;
    @Autowired PatientRepository patientRepository;
    @Autowired ServiceRepository serviceRepository;
    @Autowired SlotRepository slotRepository;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;

    private Patient patientA;
    private Patient patientB;
    private Doctor doctor;
    private Service service;
    private Slot slot;
    private User registrar;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        Specialty sp = new Specialty();
        sp.setName("TestSpec-" + Instant.now().toEpochMilli());
        sp = specialtyRepository.save(sp);

        doctor = new Doctor();
        doctor.setLastName("Тестов");
        doctor.setFirstName("Врач");
        doctor.setSpecialty(sp);
        doctor = doctorRepository.save(doctor);

        service = new Service();
        service.setName("Услуга");
        service.setSpecialty(sp);
        service.setDurationMinutes(20);
        service = serviceRepository.save(service);

        patientA = new Patient();
        patientA.setLastName("Пациент");
        patientA.setFirstName("А");
        patientA = patientRepository.save(patientA);

        patientB = new Patient();
        patientB.setLastName("Пациент");
        patientB.setFirstName("Б");
        patientB = patientRepository.save(patientB);

        Instant start = Instant.now().plus(2, ChronoUnit.DAYS).truncatedTo(ChronoUnit.HOURS);
        slot = new Slot();
        slot.setDoctor(doctor);
        slot.setStartAt(start);
        slot.setEndAt(start.plus(20, ChronoUnit.MINUTES));
        slot.setStatus(SlotStatus.FREE);
        slot = slotRepository.save(slot);

        registrar = new User();
        registrar.setUsername("reg-" + Instant.now().toEpochMilli());
        registrar.setPasswordHash(passwordEncoder.encode("password123"));
        registrar.setRole(Role.REGISTRAR);
        registrar = userRepository.save(registrar);
        authenticate(registrar);
    }

    @Test
    void doubleBookingRejected() {
        appointmentService.createInternal(patientA.getId(), slot.getId(), service.getId(),
                null, CreatedChannel.REGISTRY, details(registrar), null);

        Slot same = slotRepository.findById(slot.getId()).orElseThrow();
        assertEquals(SlotStatus.BOOKED, same.getStatus());

        BusinessException ex = assertThrows(BusinessException.class, () ->
                appointmentService.createInternal(patientB.getId(), slot.getId(), service.getId(),
                        null, CreatedChannel.REGISTRY, details(registrar), null));
        assertEquals(ErrorCodes.SLOT_ALREADY_BOOKED, ex.getCode());
    }

    @Test
    void patientCannotBookForOtherPatient() {
        User patientUser = new User();
        patientUser.setUsername("pat-" + Instant.now().toEpochMilli());
        patientUser.setPasswordHash(passwordEncoder.encode("password123"));
        patientUser.setRole(Role.PATIENT);
        patientUser.setPatient(patientA);
        patientUser = userRepository.save(patientUser);
        authenticate(patientUser);

        var req = new by.bsuir.clinicslot.dto.AppointmentDtos.CreateAppointmentRequest(
                slot.getId(), service.getId(), patientB.getId(), null);
        BusinessException ex = assertThrows(BusinessException.class, () -> appointmentService.create(req));
        assertTrue(ex.getCode().equals(ErrorCodes.FORBIDDEN));
    }

    private void authenticate(User user) {
        ClinicUserDetails details = details(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities()));
    }

    private ClinicUserDetails details(User user) {
        return new ClinicUserDetails(userRepository.findByIdWithLinks(user.getId()).orElseThrow());
    }
}
