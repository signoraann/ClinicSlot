package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.Role;
import by.bsuir.clinicslot.dto.AuthDtos.ChangePasswordRequest;
import by.bsuir.clinicslot.dto.AuthDtos.RegisterRequest;
import by.bsuir.clinicslot.dto.AuthDtos.UserMeDto;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.UserRepository;
import by.bsuir.clinicslot.security.ClinicUserDetails;
import by.bsuir.clinicslot.security.SecurityUtils;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       PatientRepository patientRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserMeDto register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw BusinessException.conflict(ErrorCodes.CONFLICT, "Имя пользователя уже занято");
        }
        Patient patient = new Patient();
        patient.setLastName(request.lastName());
        patient.setFirstName(request.firstName());
        patient.setMiddleName(request.middleName());
        patient.setBirthDate(request.birthDate());
        patient.setPhone(request.phone());
        patient = patientRepository.save(patient);

        User user = new User();
        user.setUsername(request.username());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.PATIENT);
        user.setEnabled(true);
        user.setPatient(patient);
        user = userRepository.save(user);

        return toMe(user, patient.fullName());
    }

    @Transactional(readOnly = true)
    public UserMeDto me() {
        ClinicUserDetails details = SecurityUtils.currentUser();
        User user = userRepository.findByIdWithLinks(details.getId())
                .orElseThrow(() -> BusinessException.notFound("Пользователь не найден"));
        String display = user.getPatient() != null ? user.getPatient().fullName()
                : user.getDoctor() != null ? user.getDoctor().fullName()
                : user.getUsername();
        return toMe(user, display);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        ClinicUserDetails details = SecurityUtils.currentUser();
        User user = userRepository.findById(details.getId())
                .orElseThrow(() -> BusinessException.notFound("Пользователь не найден"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCodes.BAD_CREDENTIALS, "Неверный текущий пароль", HttpStatus.BAD_REQUEST);
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private UserMeDto toMe(User user, String displayName) {
        return new UserMeDto(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                user.getDoctor() != null ? user.getDoctor().getId() : null,
                user.getPatient() != null ? user.getPatient().getId() : null,
                displayName
        );
    }
}
