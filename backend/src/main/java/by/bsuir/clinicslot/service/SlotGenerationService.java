package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.config.ClinicSlotProperties;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.DoctorScheduleRule;
import by.bsuir.clinicslot.domain.ScheduleException;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.enums.ScheduleExceptionType;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.DoctorScheduleRuleRepository;
import by.bsuir.clinicslot.repository.ScheduleExceptionRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SlotGenerationService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRuleRepository ruleRepository;
    private final ScheduleExceptionRepository exceptionRepository;
    private final SlotRepository slotRepository;
    private final ClinicSlotProperties properties;
    private final ZoneId zoneId;
    private final Clock clock;

    public SlotGenerationService(DoctorRepository doctorRepository,
                                 DoctorScheduleRuleRepository ruleRepository,
                                 ScheduleExceptionRepository exceptionRepository,
                                 SlotRepository slotRepository,
                                 ClinicSlotProperties properties,
                                 ZoneId zoneId,
                                 Clock clock) {
        this.doctorRepository = doctorRepository;
        this.ruleRepository = ruleRepository;
        this.exceptionRepository = exceptionRepository;
        this.slotRepository = slotRepository;
        this.properties = properties;
        this.zoneId = zoneId;
        this.clock = clock;
    }

    @Transactional
    public int generateForDoctor(Long doctorId, LocalDate from, LocalDate to) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> BusinessException.notFound("Врач не найден"));
        LocalDate today = LocalDate.now(clock);
        LocalDate rangeFrom = from != null ? from : today;
        LocalDate rangeTo = to != null ? to : today.plusDays(properties.getSlotHorizonDays());
        if (rangeTo.isBefore(rangeFrom)) {
            throw BusinessException.badRequest("VALIDATION_ERROR", "Некорректный период генерации");
        }

        List<DoctorScheduleRule> rules = ruleRepository.findActiveForPeriod(doctorId, rangeFrom, rangeTo);
        Map<LocalDate, ScheduleException> exceptions = new HashMap<>();
        for (ScheduleException ex : exceptionRepository.findByDoctorIdAndDateBetween(doctorId, rangeFrom, rangeTo)) {
            exceptions.put(ex.getDate(), ex);
        }

        Instant windowStart = rangeFrom.atStartOfDay(zoneId).toInstant();
        Instant windowEnd = rangeTo.plusDays(1).atStartOfDay(zoneId).toInstant();
        Map<Instant, Slot> existingByStart = new HashMap<>();
        for (Slot slot : slotRepository.findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(doctorId, windowStart, windowEnd)) {
            existingByStart.put(slot.getStartAt(), slot);
        }

        List<Slot> toSave = new ArrayList<>();
        int created = 0;

        for (LocalDate day = rangeFrom; !day.isAfter(rangeTo); day = day.plusDays(1)) {
            ScheduleException exception = exceptions.get(day);
            if (exception != null && exception.getType() == ScheduleExceptionType.DAY_OFF) {
                continue;
            }

            short weekday = (short) day.getDayOfWeek().getValue();
            List<TimeWindow> windows = new ArrayList<>();

            if (exception != null && exception.getType() == ScheduleExceptionType.CUSTOM_HOURS) {
                int slotMinutes = rules.stream()
                        .filter(r -> r.getWeekday() == weekday)
                        .map(DoctorScheduleRule::getSlotMinutes)
                        .findFirst()
                        .orElse(30);
                windows.add(new TimeWindow(exception.getStartTime(), exception.getEndTime(), slotMinutes));
            } else {
                for (DoctorScheduleRule rule : rules) {
                    if (rule.getWeekday() != weekday) {
                        continue;
                    }
                    if (day.isBefore(rule.getValidFrom())) {
                        continue;
                    }
                    if (rule.getValidTo() != null && day.isAfter(rule.getValidTo())) {
                        continue;
                    }
                    windows.add(new TimeWindow(rule.getStartTime(), rule.getEndTime(), rule.getSlotMinutes()));
                }
            }

            for (TimeWindow window : windows) {
                LocalTime cursor = window.start();
                while (cursor.plusMinutes(window.slotMinutes()).compareTo(window.end()) <= 0) {
                    Instant startAt = day.atTime(cursor).atZone(zoneId).toInstant();
                    Instant endAt = day.atTime(cursor.plusMinutes(window.slotMinutes())).atZone(zoneId).toInstant();
                    Slot existing = existingByStart.get(startAt);
                    if (existing != null) {
                        if (existing.getStatus() == SlotStatus.BOOKED) {
                            // keep booked slots intact
                        } else if (existing.getStatus() == SlotStatus.BLOCKED) {
                            // leave blocked
                        } else {
                            existing.setEndAt(endAt);
                            toSave.add(existing);
                        }
                    } else {
                        Slot slot = new Slot();
                        slot.setDoctor(doctor);
                        slot.setStartAt(startAt);
                        slot.setEndAt(endAt);
                        slot.setStatus(SlotStatus.FREE);
                        toSave.add(slot);
                        created++;
                    }
                    cursor = cursor.plusMinutes(window.slotMinutes());
                }
            }
        }

        // Remove FREE slots that are no longer in generated set for the period (optional cleanup of orphans outside windows)
        // Keep BOOKED; mark removed FREE as unused by deleting them only if FREE and not matching any desired start.
        // Simpler: do not delete; only create/update.

        if (!toSave.isEmpty()) {
            slotRepository.saveAll(toSave);
        }
        return created;
    }

    @Transactional
    public int generateForAllDoctors(LocalDate from, LocalDate to) {
        int total = 0;
        for (Doctor doctor : doctorRepository.findByActiveTrue()) {
            total += generateForDoctor(doctor.getId(), from, to);
        }
        return total;
    }

    private record TimeWindow(LocalTime start, LocalTime end, int slotMinutes) {}
}
