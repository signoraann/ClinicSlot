package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.DoctorScheduleRule;
import by.bsuir.clinicslot.domain.ScheduleException;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.ScheduleExceptionType;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.dto.ScheduleDtos.ScheduleExceptionDto;
import by.bsuir.clinicslot.dto.ScheduleDtos.ScheduleExceptionRequest;
import by.bsuir.clinicslot.dto.ScheduleDtos.ScheduleRuleDto;
import by.bsuir.clinicslot.dto.ScheduleDtos.ScheduleRuleRequest;
import by.bsuir.clinicslot.dto.ScheduleDtos.SlotDto;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.repository.CancellationReasonRepository;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.DoctorScheduleRuleRepository;
import by.bsuir.clinicslot.repository.ScheduleExceptionRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.security.ClinicUserDetails;
import by.bsuir.clinicslot.security.SecurityUtils;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ScheduleService {

    private final DoctorScheduleRuleRepository ruleRepository;
    private final ScheduleExceptionRepository exceptionRepository;
    private final DoctorRepository doctorRepository;
    private final SlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final CancellationReasonRepository cancellationReasonRepository;
    private final AppointmentService appointmentService;
    private final ZoneId zoneId;

    public ScheduleService(DoctorScheduleRuleRepository ruleRepository,
                           ScheduleExceptionRepository exceptionRepository,
                           DoctorRepository doctorRepository,
                           SlotRepository slotRepository,
                           AppointmentRepository appointmentRepository,
                           CancellationReasonRepository cancellationReasonRepository,
                           @Lazy AppointmentService appointmentService,
                           ZoneId zoneId) {
        this.ruleRepository = ruleRepository;
        this.exceptionRepository = exceptionRepository;
        this.doctorRepository = doctorRepository;
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.cancellationReasonRepository = cancellationReasonRepository;
        this.appointmentService = appointmentService;
        this.zoneId = zoneId;
    }

    @Transactional(readOnly = true)
    public List<ScheduleRuleDto> listRules(Long doctorId) {
        return ruleRepository.findByDoctorIdOrderByWeekdayAscStartTimeAsc(doctorId).stream()
                .map(this::toRuleDto).toList();
    }

    @Transactional
    public ScheduleRuleDto createRule(ScheduleRuleRequest request) {
        Doctor doctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> BusinessException.notFound("Врач не найден"));
        if (!request.endTime().isAfter(request.startTime())) {
            throw BusinessException.badRequest(ErrorCodes.VALIDATION_ERROR, "Время окончания должно быть позже начала");
        }
        DoctorScheduleRule rule = new DoctorScheduleRule();
        rule.setDoctor(doctor);
        applyRule(rule, request);
        return toRuleDto(ruleRepository.save(rule));
    }

    @Transactional
    public ScheduleRuleDto updateRule(Long id, ScheduleRuleRequest request) {
        DoctorScheduleRule rule = ruleRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Правило расписания не найдено"));
        applyRule(rule, request);
        return toRuleDto(rule);
    }

    @Transactional
    public void deleteRule(Long id) {
        if (!ruleRepository.existsById(id)) {
            throw BusinessException.notFound("Правило расписания не найдено");
        }
        ruleRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<ScheduleExceptionDto> listExceptions(Long doctorId) {
        return exceptionRepository.findByDoctorIdOrderByDateAsc(doctorId).stream()
                .map(this::toExceptionDto).toList();
    }

    @Transactional
    public ScheduleExceptionDto createException(ScheduleExceptionRequest request) {
        Doctor doctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> BusinessException.notFound("Врач не найден"));
        if (exceptionRepository.findByDoctorIdAndDate(request.doctorId(), request.date()).isPresent()) {
            throw BusinessException.conflict(ErrorCodes.CONFLICT, "Исключение на эту дату уже существует");
        }
        validateExceptionTimes(request);

        Instant dayStart = request.date().atStartOfDay(zoneId).toInstant();
        Instant dayEnd = request.date().plusDays(1).atStartOfDay(zoneId).toInstant();

        if (request.type() == ScheduleExceptionType.DAY_OFF) {
            List<Appointment> active = appointmentRepository.findActiveForDoctorInRange(
                    request.doctorId(), dayStart, dayEnd,
                    EnumSet.of(AppointmentStatus.BOOKED, AppointmentStatus.CONFIRMED,
                            AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS));
            if (!active.isEmpty()) {
                if (!Boolean.TRUE.equals(request.cancelAppointments()) || request.cancellationReasonId() == null) {
                    throw BusinessException.badRequest(ErrorCodes.CANCEL_APPOINTMENTS_REQUIRED,
                            "Есть активные записи. Укажите cancelAppointments=true и причину отмены");
                }
                CancellationReason reason = cancellationReasonRepository.findById(request.cancellationReasonId())
                        .orElseThrow(() -> BusinessException.notFound("Причина отмены не найдена"));
                ClinicUserDetails actor = SecurityUtils.currentUser();
                for (Appointment a : active) {
                    appointmentService.cancelInternal(a.getId(), reason.getId(),
                            "Отмена из-за выходного дня врача", actor);
                }
            }
            List<Slot> freeSlots = slotRepository.findByDoctorIdAndStartAtBetweenAndStatus(
                    request.doctorId(), dayStart, dayEnd, SlotStatus.FREE);
            for (Slot slot : freeSlots) {
                slot.setStatus(SlotStatus.BLOCKED);
            }
            slotRepository.saveAll(freeSlots);
        }

        ScheduleException ex = new ScheduleException();
        ex.setDoctor(doctor);
        ex.setDate(request.date());
        ex.setType(request.type());
        ex.setStartTime(request.startTime());
        ex.setEndTime(request.endTime());
        ex.setReason(request.reason());
        return toExceptionDto(exceptionRepository.save(ex));
    }

    @Transactional
    public void deleteException(Long id) {
        if (!exceptionRepository.existsById(id)) {
            throw BusinessException.notFound("Исключение не найдено");
        }
        exceptionRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<SlotDto> listSlots(Long doctorId, LocalDate from, LocalDate to) {
        Instant start = from.atStartOfDay(zoneId).toInstant();
        Instant end = to.plusDays(1).atStartOfDay(zoneId).toInstant();
        return slotRepository.findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(doctorId, start, end).stream()
                .map(s -> new SlotDto(s.getId(), doctorId, s.getStartAt(), s.getEndAt(), s.getStatus()))
                .toList();
    }

    private void applyRule(DoctorScheduleRule rule, ScheduleRuleRequest request) {
        rule.setWeekday(request.weekday());
        rule.setStartTime(request.startTime());
        rule.setEndTime(request.endTime());
        rule.setSlotMinutes(request.slotMinutes());
        rule.setValidFrom(request.validFrom());
        rule.setValidTo(request.validTo());
    }

    private void validateExceptionTimes(ScheduleExceptionRequest request) {
        if (request.type() == ScheduleExceptionType.CUSTOM_HOURS) {
            if (request.startTime() == null || request.endTime() == null
                    || !request.endTime().isAfter(request.startTime())) {
                throw BusinessException.badRequest(ErrorCodes.VALIDATION_ERROR,
                        "Для CUSTOM_HOURS нужны корректные startTime и endTime");
            }
        }
    }

    private ScheduleRuleDto toRuleDto(DoctorScheduleRule r) {
        return new ScheduleRuleDto(r.getId(), r.getDoctor().getId(), r.getWeekday(),
                r.getStartTime(), r.getEndTime(), r.getSlotMinutes(), r.getValidFrom(), r.getValidTo());
    }

    private ScheduleExceptionDto toExceptionDto(ScheduleException e) {
        return new ScheduleExceptionDto(e.getId(), e.getDoctor().getId(), e.getDate(), e.getType(),
                e.getStartTime(), e.getEndTime(), e.getReason());
    }
}
