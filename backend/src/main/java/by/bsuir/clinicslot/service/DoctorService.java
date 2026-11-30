package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.domain.Cabinet;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Specialty;
import by.bsuir.clinicslot.dto.DoctorDtos.DoctorDto;
import by.bsuir.clinicslot.dto.DoctorDtos.DoctorRequest;
import by.bsuir.clinicslot.repository.CabinetRepository;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.SpecialtyRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final SpecialtyRepository specialtyRepository;
    private final CabinetRepository cabinetRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         SpecialtyRepository specialtyRepository,
                         CabinetRepository cabinetRepository) {
        this.doctorRepository = doctorRepository;
        this.specialtyRepository = specialtyRepository;
        this.cabinetRepository = cabinetRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorDto> list(Long specialtyId, boolean activeOnly) {
        return doctorRepository.findCatalog(specialtyId, activeOnly).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public DoctorDto get(Long id) {
        return toDto(doctorRepository.findByIdWithDetails(id)
                .orElseThrow(() -> BusinessException.notFound("Врач не найден")));
    }

    @Transactional
    public DoctorDto create(DoctorRequest request) {
        Doctor d = new Doctor();
        apply(d, request);
        return toDto(doctorRepository.save(d));
    }

    @Transactional
    public DoctorDto update(Long id, DoctorRequest request) {
        Doctor d = doctorRepository.findByIdWithDetails(id)
                .orElseThrow(() -> BusinessException.notFound("Врач не найден"));
        apply(d, request);
        return toDto(d);
    }

    private void apply(Doctor d, DoctorRequest request) {
        Specialty specialty = specialtyRepository.findById(request.specialtyId())
                .orElseThrow(() -> BusinessException.notFound("Специальность не найдена"));
        d.setLastName(request.lastName().trim());
        d.setFirstName(request.firstName().trim());
        d.setMiddleName(request.middleName());
        d.setSpecialty(specialty);
        if (request.cabinetId() != null) {
            Cabinet cabinet = cabinetRepository.findById(request.cabinetId())
                    .orElseThrow(() -> BusinessException.notFound("Кабинет не найден"));
            d.setCabinet(cabinet);
        } else {
            d.setCabinet(null);
        }
        if (request.active() != null) {
            d.setActive(request.active());
        }
    }

    private DoctorDto toDto(Doctor d) {
        return new DoctorDto(
                d.getId(),
                d.getLastName(),
                d.getFirstName(),
                d.getMiddleName(),
                d.getSpecialty().getId(),
                d.getSpecialty().getName(),
                d.getCabinet() != null ? d.getCabinet().getId() : null,
                d.getCabinet() != null ? d.getCabinet().getNumber() : null,
                d.isActive()
        );
    }
}
