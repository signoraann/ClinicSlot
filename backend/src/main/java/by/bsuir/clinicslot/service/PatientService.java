package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.dto.PatientDtos.PatientDto;
import by.bsuir.clinicslot.dto.PatientDtos.PatientRequest;
import by.bsuir.clinicslot.repository.PatientRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional(readOnly = true)
    public Page<PatientDto> search(String q, boolean activeOnly, Pageable pageable) {
        return patientRepository.search(q, activeOnly, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public PatientDto get(Long id) {
        return toDto(patientRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Пациент не найден")));
    }

    @Transactional
    public PatientDto create(PatientRequest request) {
        Patient p = new Patient();
        apply(p, request);
        return toDto(patientRepository.save(p));
    }

    @Transactional
    public PatientDto update(Long id, PatientRequest request) {
        Patient p = patientRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Пациент не найден"));
        apply(p, request);
        return toDto(p);
    }

    @Transactional
    public PatientDto deactivate(Long id) {
        Patient p = patientRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Пациент не найден"));
        p.setActive(false);
        return toDto(p);
    }

    private void apply(Patient p, PatientRequest request) {
        p.setLastName(request.lastName().trim());
        p.setFirstName(request.firstName().trim());
        p.setMiddleName(request.middleName());
        p.setBirthDate(request.birthDate());
        p.setPhone(request.phone());
    }

    private PatientDto toDto(Patient p) {
        return new PatientDto(
                p.getId(), p.getLastName(), p.getFirstName(), p.getMiddleName(),
                p.getBirthDate(), p.getPhone(), p.isActive()
        );
    }
}
