package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.config.ClinicSlotProperties;
import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.AppointmentStatusHistory;
import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.CreatedChannel;
import by.bsuir.clinicslot.domain.enums.Role;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.dto.AppointmentDtos.AppointmentDto;
import by.bsuir.clinicslot.dto.AppointmentDtos.CancelAppointmentRequest;
import by.bsuir.clinicslot.dto.AppointmentDtos.CreateAppointmentRequest;
import by.bsuir.clinicslot.dto.AppointmentDtos.RescheduleAppointmentRequest;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.repository.AppointmentStatusHistoryRepository;
import by.bsuir.clinicslot.repository.CancellationReasonRepository;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.ServiceRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.repository.UserRepository;
import by.bsuir.clinicslot.security.ClinicUserDetails;
import by.bsuir.clinicslot.security.SecurityUtils;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private static final Set<AppointmentStatus> ACTIVE = EnumSet.of(
            AppointmentStatus.BOOKED, AppointmentStatus.CONFIRMED,
            AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS);

    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final SlotRepository slotRepository;
    private final ServiceRepository serviceRepository;
    private final PatientRepository patientRepository;
    private final CancellationReasonRepository cancellationReasonRepository;
    private final UserRepository userRepository;
    private final ClinicSlotProperties properties;
    private final ZoneId zoneId;
    private final Clock clock;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              AppointmentStatusHistoryRepository historyRepository,
                              SlotRepository slotRepository,
                              ServiceRepository serviceRepository,
                              PatientRepository patientRepository,
                              CancellationReasonRepository cancellationReasonRepository,
                              UserRepository userRepository,
                              ClinicSlotProperties properties,
                              ZoneId zoneId,
                              Clock clock) {
        this.appointmentRepository = appointmentRepository;
        this.historyRepository = historyRepository;
        this.slotRepository = slotRepository;
        this.serviceRepository = serviceRepository;
        this.patientRepository = patientRepository;
        this.cancellationReasonRepository = cancellationReasonRepository;
        this.userRepository = userRepository;
        this.properties = properties;
        this.zoneId = zoneId;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AppointmentDto get(Long id) {
        Appointment a = load(id);
        assertCanView(a, SecurityUtils.currentUser());
        return toDto(a);
    }

    @Transactional(readOnly = true)
    public Page<AppointmentDto> search(Long patientId, Long doctorId, AppointmentStatus status,
                                       Instant from, Instant to, Pageable pageable) {
        ClinicUserDetails user = SecurityUtils.currentUser();
        Long effectivePatient = patientId;
        Long effectiveDoctor = doctorId;
        if (user.getRole() == Role.PATIENT) {
            effectivePatient = user.getPatientId();
        } else if (user.getRole() == Role.DOCTOR) {
            effectiveDoctor = user.getDoctorId();
        }
        Instant f = from != null ? from : Instant.EPOCH;
        Instant t = to != null ? to : Instant.parse("9999-12-31T00:00:00Z");
        return appointmentRepository.search(effectivePatient, effectiveDoctor, status, f, t, pageable)
                .map(this::toDto);
    }

    @Transactional
    public AppointmentDto create(CreateAppointmentRequest request) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        CreatedChannel channel;
        Long patientId;

        if (actor.getRole() == Role.PATIENT) {
            channel = CreatedChannel.ONLINE;
            patientId = actor.getPatientId();
            if (patientId == null) {
                throw BusinessException.forbidden("Пациент не привязан к учётной записи");
            }
            if (request.patientId() != null && !request.patientId().equals(patientId)) {
                throw BusinessException.forbidden("Нельзя создавать запись за другого пациента");
            }
        } else if (actor.getRole() == Role.REGISTRAR || actor.getRole() == Role.ADMIN) {
            channel = CreatedChannel.REGISTRY;
            if (request.patientId() == null) {
                throw BusinessException.badRequest(ErrorCodes.VALIDATION_ERROR, "Укажите patientId");
            }
            patientId = request.patientId();
        } else {
            throw BusinessException.forbidden("Недостаточно прав для создания записи");
        }

        return toDto(createInternal(patientId, request.slotId(), request.serviceId(),
                request.reason(), channel, actor, null));
    }

    @Transactional
    public Appointment createInternal(Long patientId, Long slotId, Long serviceId, String reason,
                                      CreatedChannel channel, ClinicUserDetails actor,
                                      Appointment rescheduledFrom) {
        Instant now = clock.instant();
        Slot slot = slotRepository.findByIdForUpdate(slotId)
                .orElseThrow(() -> BusinessException.notFound("Слот не найден"));
        Doctor doctor = slot.getDoctor();
        if (!doctor.isActive()) {
            throw BusinessException.badRequest(ErrorCodes.DOCTOR_INACTIVE, "Врач неактивен");
        }
        if (slot.getStatus() != SlotStatus.FREE) {
            throw BusinessException.conflict(ErrorCodes.SLOT_ALREADY_BOOKED, "Слот уже занят");
        }
        if (!slot.getStartAt().isAfter(now) && actor.getRole() == Role.PATIENT) {
            throw BusinessException.badRequest(ErrorCodes.PAST_SLOT, "Нельзя записаться на прошедший слот");
        }
        if (!slot.getStartAt().isAfter(now) && actor.getRole() != Role.ADMIN && actor.getRole() != Role.REGISTRAR) {
            throw BusinessException.badRequest(ErrorCodes.PAST_SLOT, "Нельзя создать запись в прошлом");
        }

        by.bsuir.clinicslot.domain.Service service = serviceRepository.findByIdWithSpecialty(serviceId)
                .orElseThrow(() -> BusinessException.notFound("Услуга не найдена"));
        if (!service.getSpecialty().getId().equals(doctor.getSpecialty().getId())) {
            throw BusinessException.badRequest(ErrorCodes.SPECIALTY_MISMATCH,
                    "Специальность услуги не совпадает со специальностью врача");
        }

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> BusinessException.notFound("Пациент не найден"));

        List<Appointment> overlapping = appointmentRepository.findOverlappingActive(
                patientId, slot.getStartAt(), slot.getEndAt(), ACTIVE);
        if (!overlapping.isEmpty()) {
            throw BusinessException.conflict(ErrorCodes.OVERLAPPING_APPOINTMENT,
                    "У пациента уже есть пересекающаяся активная запись");
        }

        long activeFuture = appointmentRepository.countActiveFuture(patientId, now, ACTIVE);
        if (activeFuture >= properties.getMaxActiveAppointments()) {
            throw BusinessException.badRequest(ErrorCodes.MAX_APPOINTMENTS,
                    "Превышен лимит активных будущих записей (" + properties.getMaxActiveAppointments() + ")");
        }

        slot.setStatus(SlotStatus.BOOKED);
        slotRepository.saveAndFlush(slot);

        User createdBy = userRepository.findById(actor.getId()).orElse(null);

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setSlot(slot);
        appointment.setService(service);
        appointment.setStatus(AppointmentStatus.BOOKED);
        appointment.setReason(reason);
        appointment.setCreatedChannel(channel);
        appointment.setCreatedBy(createdBy);
        appointment.setRescheduledFrom(rescheduledFrom);
        appointment = appointmentRepository.save(appointment);

        writeHistory(appointment, null, AppointmentStatus.BOOKED, createdBy, "Создание записи");
        return appointment;
    }

    @Transactional
    public AppointmentDto confirm(Long id) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        requireStaff(actor);
        Appointment a = load(id);
        transition(a, AppointmentStatus.CONFIRMED, actor, "Подтверждение");
        return toDto(a);
    }

    @Transactional
    public AppointmentDto cancel(Long id, CancelAppointmentRequest request) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        return toDto(cancelInternal(id, request.cancellationReasonId(), request.comment(), actor));
    }

    @Transactional
    public Appointment cancelInternal(Long id, Long cancellationReasonId, String comment, ClinicUserDetails actor) {
        Appointment a = load(id);
        assertCanCancel(a, actor);

        Instant now = clock.instant();
        if (actor.getRole() == Role.PATIENT) {
            Instant deadline = a.getSlot().getStartAt().minus(Duration.ofHours(properties.getCancelHours()));
            if (now.isAfter(deadline)) {
                throw BusinessException.badRequest(ErrorCodes.CANCEL_TOO_LATE,
                        "Отмена возможна не позднее чем за " + properties.getCancelHours() + " ч до начала");
            }
        }

        CancellationReason reason = cancellationReasonRepository.findById(cancellationReasonId)
                .orElseThrow(() -> BusinessException.notFound("Причина отмены не найдена"));

        User user = userRepository.findById(actor.getId()).orElse(null);
        AppointmentStatus from = a.getStatus();
        if (!from.canTransitionTo(AppointmentStatus.CANCELLED)) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Нельзя отменить запись в статусе " + from.getDisplayName());
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        a.setCancelledAt(now);
        a.setCancellationReason(reason);
        a.setCancelledBy(user);
        freeSlot(a.getSlot());
        writeHistory(a, from, AppointmentStatus.CANCELLED, user, comment);
        return a;
    }

    @Transactional
    public AppointmentDto reschedule(Long id, RescheduleAppointmentRequest request) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        Appointment old = load(id);
        assertCanCancel(old, actor);

        CancellationReason reason = cancellationReasonRepository.findById(request.cancellationReasonId())
                .orElseThrow(() -> BusinessException.notFound("Причина отмены не найдена"));

        Long serviceId = request.newServiceId() != null ? request.newServiceId() : old.getService().getId();
        CreatedChannel channel = actor.getRole() == Role.PATIENT ? CreatedChannel.ONLINE : CreatedChannel.REGISTRY;
        Long patientId = old.getPatient().getId();
        String appointmentReason = old.getReason();

        User user = userRepository.findById(actor.getId()).orElse(null);
        AppointmentStatus from = old.getStatus();
        if (!from.canTransitionTo(AppointmentStatus.CANCELLED)) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Нельзя перенести запись в статусе " + from.getDisplayName());
        }
        old.setStatus(AppointmentStatus.CANCELLED);
        old.setCancelledAt(clock.instant());
        old.setCancellationReason(reason);
        old.setCancelledBy(user);
        freeSlot(old.getSlot());
        writeHistory(old, from, AppointmentStatus.CANCELLED, user,
                request.comment() != null ? request.comment() : "Перенос записи");
        appointmentRepository.saveAndFlush(old);

        Appointment neu = createInternal(patientId, request.newSlotId(), serviceId,
                appointmentReason, channel, actor, old);

        return toDto(neu);
    }

    @Transactional
    public AppointmentDto checkIn(Long id) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        requireStaff(actor);
        Appointment a = load(id);
        Instant now = clock.instant();
        LocalDate slotDay = a.getSlot().getStartAt().atZone(zoneId).toLocalDate();
        if (!slotDay.equals(LocalDate.now(clock))) {
            throw BusinessException.badRequest(ErrorCodes.CHECKIN_WRONG_DAY, "Регистрация возможна только в день приёма");
        }
        Instant earliest = a.getSlot().getStartAt().minus(Duration.ofMinutes(properties.getCheckinMinutesBefore()));
        if (now.isBefore(earliest)) {
            throw BusinessException.badRequest(ErrorCodes.CHECKIN_TOO_EARLY,
                    "Слишком рано для регистрации (доступно за " + properties.getCheckinMinutesBefore() + " мин)");
        }
        a.setCheckedInAt(now);
        transition(a, AppointmentStatus.CHECKED_IN, actor, "Пациент прибыл");
        return toDto(a);
    }

    @Transactional
    public AppointmentDto start(Long id) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        Appointment a = load(id);
        assertDoctorOrAdmin(a, actor);
        if (a.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Начать приём можно только из статуса «Пациент прибыл»");
        }
        a.setStartedAt(clock.instant());
        transition(a, AppointmentStatus.IN_PROGRESS, actor, "Начало приёма");
        return toDto(a);
    }

    @Transactional
    public AppointmentDto complete(Long id) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        Appointment a = load(id);
        assertDoctorOrAdmin(a, actor);
        if (a.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Завершить можно только идущий приём");
        }
        a.setFinishedAt(clock.instant());
        transition(a, AppointmentStatus.COMPLETED, actor, "Завершение приёма");
        return toDto(a);
    }

    @Transactional
    public AppointmentDto markNoShow(Long id) {
        ClinicUserDetails actor = SecurityUtils.currentUser();
        requireStaff(actor);
        Appointment a = load(id);
        Instant threshold = a.getSlot().getStartAt().plus(Duration.ofMinutes(properties.getNoshowGraceMinutes()));
        if (clock.instant().isBefore(threshold)) {
            throw BusinessException.badRequest(ErrorCodes.NOSHOW_TOO_EARLY,
                    "Неявку можно отметить только после начала слота + " + properties.getNoshowGraceMinutes() + " мин");
        }
        AppointmentStatus from = a.getStatus();
        if (!from.canTransitionTo(AppointmentStatus.NO_SHOW)) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Нельзя отметить неявку из статуса " + from.getDisplayName());
        }
        User user = userRepository.findById(actor.getId()).orElse(null);
        a.setStatus(AppointmentStatus.NO_SHOW);
        // slot stays BOOKED historically but free for reuse? Spec: NO_SHOW occupies load; don't free for rebooking as FREE typically
        // Keep slot BOOKED to reflect occupied past slot; analytics treats NO_SHOW as occupied.
        writeHistory(a, from, AppointmentStatus.NO_SHOW, user, "Неявка");
        return toDto(a);
    }

    private void transition(Appointment a, AppointmentStatus to, ClinicUserDetails actor, String comment) {
        AppointmentStatus from = a.getStatus();
        if (!from.canTransitionTo(to)) {
            throw BusinessException.badRequest(ErrorCodes.INVALID_STATUS_TRANSITION,
                    "Недопустимый переход: " + from.getDisplayName() + " → " + to.getDisplayName());
        }
        User user = userRepository.findById(actor.getId()).orElse(null);
        a.setStatus(to);
        writeHistory(a, from, to, user, comment);
    }

    private void writeHistory(Appointment a, AppointmentStatus from, AppointmentStatus to, User user, String comment) {
        AppointmentStatusHistory h = new AppointmentStatusHistory();
        h.setAppointment(a);
        h.setFromStatus(from);
        h.setToStatus(to);
        h.setChangedAt(clock.instant());
        h.setChangedBy(user);
        h.setComment(comment);
        historyRepository.save(h);
    }

    private void freeSlot(Slot slot) {
        slot.setStatus(SlotStatus.FREE);
        slotRepository.save(slot);
    }

    private Appointment load(Long id) {
        return appointmentRepository.findByIdWithDetails(id)
                .orElseThrow(() -> BusinessException.notFound("Запись не найдена"));
    }

    private void assertCanView(Appointment a, ClinicUserDetails user) {
        if (user.getRole() == Role.ADMIN || user.getRole() == Role.REGISTRAR) {
            return;
        }
        if (user.getRole() == Role.DOCTOR && user.getDoctorId() != null
                && user.getDoctorId().equals(a.getDoctor().getId())) {
            return;
        }
        if (user.getRole() == Role.PATIENT && user.getPatientId() != null
                && user.getPatientId().equals(a.getPatient().getId())) {
            return;
        }
        throw BusinessException.forbidden("Нет доступа к этой записи");
    }

    private void assertCanCancel(Appointment a, ClinicUserDetails user) {
        if (user.getRole() == Role.ADMIN || user.getRole() == Role.REGISTRAR) {
            return;
        }
        if (user.getRole() == Role.PATIENT && user.getPatientId() != null
                && user.getPatientId().equals(a.getPatient().getId())) {
            return;
        }
        throw BusinessException.forbidden("Нельзя отменить эту запись");
    }

    private void assertDoctorOrAdmin(Appointment a, ClinicUserDetails user) {
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        if (user.getRole() == Role.DOCTOR && user.getDoctorId() != null
                && user.getDoctorId().equals(a.getDoctor().getId())) {
            return;
        }
        throw BusinessException.forbidden("Только лечащий врач или администратор");
    }

    private void requireStaff(ClinicUserDetails user) {
        if (user.getRole() != Role.ADMIN && user.getRole() != Role.REGISTRAR && user.getRole() != Role.DOCTOR) {
            throw BusinessException.forbidden("Недостаточно прав");
        }
    }

    private AppointmentDto toDto(Appointment a) {
        return new AppointmentDto(
                a.getId(),
                a.getPatient().getId(),
                a.getPatient().fullName(),
                a.getDoctor().getId(),
                a.getDoctor().fullName(),
                a.getSlot().getId(),
                a.getSlot().getStartAt(),
                a.getSlot().getEndAt(),
                a.getService().getId(),
                a.getService().getName(),
                a.getStatus(),
                a.getStatus().getDisplayName(),
                a.getReason(),
                a.getCreatedChannel(),
                a.getCheckedInAt(),
                a.getStartedAt(),
                a.getFinishedAt(),
                a.getCancelledAt(),
                a.getCancellationReason() != null ? a.getCancellationReason().getId() : null,
                a.getCancellationReason() != null ? a.getCancellationReason().getName() : null,
                a.getRescheduledFrom() != null ? a.getRescheduledFrom().getId() : null,
                a.getVersion()
        );
    }
}
