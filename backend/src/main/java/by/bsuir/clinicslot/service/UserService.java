package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.dto.UserDtos.CreateUserRequest;
import by.bsuir.clinicslot.dto.UserDtos.UpdateUserRequest;
import by.bsuir.clinicslot.dto.UserDtos.UserDto;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.UserRepository;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       DoctorRepository doctorRepository,
                       PatientRepository patientRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public UserDto get(Long id) {
        return toDto(userRepository.findByIdWithLinks(id)
                .orElseThrow(() -> BusinessException.notFound("Пользователь не найден")));
    }

    @Transactional
    public UserDto create(CreateUserRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw BusinessException.conflict(ErrorCodes.CONFLICT, "Имя пользователя уже занято");
        }
        User user = new User();
        user.setUsername(request.username());
        user.setPasswordHash(passwordEncoder.encode(request.temporaryPassword()));
        user.setRole(request.role());
        user.setEnabled(true);
        applyLinks(user, request.doctorId(), request.patientId());
        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserDto update(Long id, UpdateUserRequest request) {
        User user = userRepository.findByIdWithLinks(id)
                .orElseThrow(() -> BusinessException.notFound("Пользователь не найден"));
        if (request.role() != null) {
            user.setRole(request.role());
        }
        if (request.enabled() != null) {
            user.setEnabled(request.enabled());
        }
        if (request.doctorId() != null || request.patientId() != null) {
            applyLinks(user,
                    request.doctorId() != null ? request.doctorId() : (user.getDoctor() != null ? user.getDoctor().getId() : null),
                    request.patientId() != null ? request.patientId() : (user.getPatient() != null ? user.getPatient().getId() : null));
        }
        return toDto(userRepository.save(user));
    }

    private void applyLinks(User user, Long doctorId, Long patientId) {
        if (doctorId != null) {
            Doctor doctor = doctorRepository.findById(doctorId)
                    .orElseThrow(() -> BusinessException.notFound("Врач не найден"));
            user.setDoctor(doctor);
        } else {
            user.setDoctor(null);
        }
        if (patientId != null) {
            Patient patient = patientRepository.findById(patientId)
                    .orElseThrow(() -> BusinessException.notFound("Пациент не найден"));
            user.setPatient(patient);
        } else {
            user.setPatient(null);
        }
    }

    private UserDto toDto(User user) {
        return new UserDto(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                user.isEnabled(),
                user.getDoctor() != null ? user.getDoctor().getId() : null,
                user.getPatient() != null ? user.getPatient().getId() : null
        );
    }
}
