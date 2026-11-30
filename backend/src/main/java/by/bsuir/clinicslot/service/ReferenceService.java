package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.Cabinet;
import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.Specialty;
import by.bsuir.clinicslot.dto.ReferenceDtos.*;
import by.bsuir.clinicslot.repository.CabinetRepository;
import by.bsuir.clinicslot.repository.CancellationReasonRepository;
import by.bsuir.clinicslot.repository.ServiceRepository;
import by.bsuir.clinicslot.repository.SpecialtyRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReferenceService {

    private final SpecialtyRepository specialtyRepository;
    private final CabinetRepository cabinetRepository;
    private final ServiceRepository serviceRepository;
    private final CancellationReasonRepository cancellationReasonRepository;

    public ReferenceService(SpecialtyRepository specialtyRepository,
                            CabinetRepository cabinetRepository,
                            ServiceRepository serviceRepository,
                            CancellationReasonRepository cancellationReasonRepository) {
        this.specialtyRepository = specialtyRepository;
        this.cabinetRepository = cabinetRepository;
        this.serviceRepository = serviceRepository;
        this.cancellationReasonRepository = cancellationReasonRepository;
    }

    @Transactional(readOnly = true)
    public List<SpecialtyDto> listSpecialties(boolean activeOnly) {
        List<Specialty> list = activeOnly
                ? specialtyRepository.findByActiveTrueOrderByNameAsc()
                : specialtyRepository.findAll();
        return list.stream().map(s -> new SpecialtyDto(s.getId(), s.getName(), s.isActive())).toList();
    }

    @Transactional
    public SpecialtyDto createSpecialty(SpecialtyRequest request) {
        if (specialtyRepository.existsByNameIgnoreCase(request.name())) {
            throw BusinessException.conflict(ErrorCodes.CONFLICT, "Специальность уже существует");
        }
        Specialty s = new Specialty();
        s.setName(request.name().trim());
        s = specialtyRepository.save(s);
        return new SpecialtyDto(s.getId(), s.getName(), s.isActive());
    }

    @Transactional
    public SpecialtyDto updateSpecialty(Long id, SpecialtyRequest request) {
        Specialty s = specialtyRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Специальность не найдена"));
        s.setName(request.name().trim());
        return new SpecialtyDto(s.getId(), s.getName(), s.isActive());
    }

    @Transactional
    public SpecialtyDto deactivateSpecialty(Long id) {
        Specialty s = specialtyRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Специальность не найдена"));
        s.setActive(false);
        return new SpecialtyDto(s.getId(), s.getName(), s.isActive());
    }

    @Transactional(readOnly = true)
    public List<CabinetDto> listCabinets(boolean activeOnly) {
        List<Cabinet> list = activeOnly
                ? cabinetRepository.findByActiveTrueOrderByNumberAsc()
                : cabinetRepository.findAll();
        return list.stream().map(c -> new CabinetDto(c.getId(), c.getNumber(), c.getFloor(), c.isActive())).toList();
    }

    @Transactional
    public CabinetDto createCabinet(CabinetRequest request) {
        if (cabinetRepository.existsByNumber(request.number())) {
            throw BusinessException.conflict(ErrorCodes.CONFLICT, "Кабинет с таким номером уже есть");
        }
        Cabinet c = new Cabinet();
        c.setNumber(request.number().trim());
        c.setFloor(request.floor());
        c = cabinetRepository.save(c);
        return new CabinetDto(c.getId(), c.getNumber(), c.getFloor(), c.isActive());
    }

    @Transactional
    public CabinetDto updateCabinet(Long id, CabinetRequest request) {
        Cabinet c = cabinetRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Кабинет не найден"));
        c.setNumber(request.number().trim());
        c.setFloor(request.floor());
        return new CabinetDto(c.getId(), c.getNumber(), c.getFloor(), c.isActive());
    }

    @Transactional
    public CabinetDto deactivateCabinet(Long id) {
        Cabinet c = cabinetRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Кабинет не найден"));
        c.setActive(false);
        return new CabinetDto(c.getId(), c.getNumber(), c.getFloor(), c.isActive());
    }

    @Transactional(readOnly = true)
    public List<ServiceDto> listServices(boolean activeOnly, Long specialtyId) {
        List<by.bsuir.clinicslot.domain.Service> list;
        if (specialtyId != null) {
            list = serviceRepository.findBySpecialtyIdAndActiveTrueOrderByNameAsc(specialtyId);
        } else if (activeOnly) {
            list = serviceRepository.findByActiveTrueOrderByNameAsc();
        } else {
            list = serviceRepository.findAll();
        }
        return list.stream().map(this::toServiceDto).toList();
    }

    @Transactional
    public ServiceDto createService(ServiceRequest request) {
        Specialty specialty = specialtyRepository.findById(request.specialtyId())
                .orElseThrow(() -> BusinessException.notFound("Специальность не найдена"));
        by.bsuir.clinicslot.domain.Service s = new by.bsuir.clinicslot.domain.Service();
        s.setName(request.name().trim());
        s.setSpecialty(specialty);
        s.setDurationMinutes(request.durationMinutes());
        s = serviceRepository.save(s);
        return toServiceDto(s);
    }

    @Transactional
    public ServiceDto updateService(Long id, ServiceRequest request) {
        by.bsuir.clinicslot.domain.Service s = serviceRepository.findByIdWithSpecialty(id)
                .orElseThrow(() -> BusinessException.notFound("Услуга не найдена"));
        Specialty specialty = specialtyRepository.findById(request.specialtyId())
                .orElseThrow(() -> BusinessException.notFound("Специальность не найдена"));
        s.setName(request.name().trim());
        s.setSpecialty(specialty);
        s.setDurationMinutes(request.durationMinutes());
        return toServiceDto(s);
    }

    @Transactional
    public ServiceDto deactivateService(Long id) {
        by.bsuir.clinicslot.domain.Service s = serviceRepository.findByIdWithSpecialty(id)
                .orElseThrow(() -> BusinessException.notFound("Услуга не найдена"));
        s.setActive(false);
        return toServiceDto(s);
    }

    @Transactional(readOnly = true)
    public List<CancellationReasonDto> listCancellationReasons(boolean activeOnly) {
        List<CancellationReason> list = activeOnly
                ? cancellationReasonRepository.findByActiveTrueOrderByNameAsc()
                : cancellationReasonRepository.findAll();
        return list.stream()
                .map(r -> new CancellationReasonDto(r.getId(), r.getName(), r.getInitiator(), r.isActive()))
                .toList();
    }

    @Transactional
    public CancellationReasonDto createCancellationReason(CancellationReasonRequest request) {
        CancellationReason r = new CancellationReason();
        r.setName(request.name().trim());
        r.setInitiator(request.initiator());
        r = cancellationReasonRepository.save(r);
        return new CancellationReasonDto(r.getId(), r.getName(), r.getInitiator(), r.isActive());
    }

    @Transactional
    public CancellationReasonDto updateCancellationReason(Long id, CancellationReasonRequest request) {
        CancellationReason r = cancellationReasonRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Причина отмены не найдена"));
        r.setName(request.name().trim());
        r.setInitiator(request.initiator());
        return new CancellationReasonDto(r.getId(), r.getName(), r.getInitiator(), r.isActive());
    }

    @Transactional
    public CancellationReasonDto deactivateCancellationReason(Long id) {
        CancellationReason r = cancellationReasonRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Причина отмены не найдена"));
        r.setActive(false);
        return new CancellationReasonDto(r.getId(), r.getName(), r.getInitiator(), r.isActive());
    }

    private ServiceDto toServiceDto(by.bsuir.clinicslot.domain.Service s) {
        return new ServiceDto(
                s.getId(),
                s.getName(),
                s.getSpecialty().getId(),
                s.getSpecialty().getName(),
                s.getDurationMinutes(),
                s.isActive()
        );
    }
}
