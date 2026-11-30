package by.bsuir.clinicslot.demo;

import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.AppointmentStatusHistory;
import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.ClinicSetting;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.Service;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.CreatedChannel;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.repository.AppointmentStatusHistoryRepository;
import by.bsuir.clinicslot.repository.CancellationReasonRepository;
import by.bsuir.clinicslot.repository.ClinicSettingRepository;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.ServiceRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.service.SlotGenerationService;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
import java.util.List;
import java.util.Random;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Дозаполняет демо-базу правдоподобными данными относительно сегодняшней даты.
 * Запускается после DemoDataLoader и только в профиле demo. Данные синтетические.
 */
@Component
@Profile("demo")
@Order(3)
public class DemoDataEnricher implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataEnricher.class);
    private static final String FLAG = "demo.enrich.v1.completed";
    private static final int DAYS_BACK = 180;
    private static final int DAYS_AHEAD = 21;
    private static final int TARGET_PATIENTS = 220;

    /** Целевая заполненность слотов по врачам: часть врачей загружена сильнее остальных. */
    private static final double[] DOCTOR_FILL = {0.66, 0.52, 0.74, 0.38, 0.58, 0.46, 0.70, 0.33, 0.55, 0.48};

    private record PendingReschedule(Appointment appointment, Patient patient, Service service,
                                     Instant parentStart, Instant cancelledAt) {}

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final ServiceRepository serviceRepository;
    private final CancellationReasonRepository cancellationReasonRepository;
    private final SlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final ClinicSettingRepository clinicSettingRepository;
    private final SlotGenerationService slotGenerationService;
    private final ZoneId zoneId;
    private final Clock clock;

    public DemoDataEnricher(DoctorRepository doctorRepository,
                            PatientRepository patientRepository,
                            ServiceRepository serviceRepository,
                            CancellationReasonRepository cancellationReasonRepository,
                            SlotRepository slotRepository,
                            AppointmentRepository appointmentRepository,
                            AppointmentStatusHistoryRepository historyRepository,
                            ClinicSettingRepository clinicSettingRepository,
                            SlotGenerationService slotGenerationService,
                            ZoneId zoneId,
                            Clock clock) {
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.serviceRepository = serviceRepository;
        this.cancellationReasonRepository = cancellationReasonRepository;
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.historyRepository = historyRepository;
        this.clinicSettingRepository = clinicSettingRepository;
        this.slotGenerationService = slotGenerationService;
        this.zoneId = zoneId;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (clinicSettingRepository.findById(FLAG).isPresent()) {
            log.info("Demo enrich already applied — skip");
            return;
        }
        List<Doctor> doctors = doctorRepository.findByActiveTrue().stream()
                .sorted(Comparator.comparing(Doctor::getId))
                .toList();
        List<Service> services = serviceRepository.findAll(Sort.by("id"));
        List<CancellationReason> reasons = cancellationReasonRepository.findAll(Sort.by("id"));
        if (doctors.isEmpty() || services.isEmpty() || reasons.isEmpty()) {
            log.warn("Demo enrich skipped: base demo data not found");
            return;
        }

        log.info("Starting demo enrich…");
        Random rnd = new Random(2026);
        Instant now = clock.instant();
        LocalDate today = LocalDate.now(clock);
        LocalDate from = today.minusDays(DAYS_BACK);
        LocalDate to = today.plusDays(DAYS_AHEAD);
        Instant fromInstant = from.atStartOfDay(zoneId).toInstant();
        Instant toInstant = to.plusDays(1).atStartOfDay(zoneId).toInstant();

        List<Patient> patients = topUpPatients(rnd);

        int created = 0;
        for (int idx = 0; idx < doctors.size(); idx++) {
            created += enrichDoctor(doctors.get(idx), idx, patients, services, reasons, rnd, now,
                    from, to, fromInstant, toInstant);
        }

        ClinicSetting flag = new ClinicSetting();
        flag.setSettingKey(FLAG);
        flag.setSettingValue("true");
        clinicSettingRepository.save(flag);
        log.info("Demo enrich completed: appointments added = {}", created);
    }

    private int enrichDoctor(Doctor doctor, int idx, List<Patient> patients, List<Service> services,
                             List<CancellationReason> reasons, Random rnd, Instant now,
                             LocalDate from, LocalDate to, Instant fromInstant, Instant toInstant) {
        slotGenerationService.generateForDoctor(doctor.getId(), from, to);
        List<Slot> slots = slotRepository.findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(
                doctor.getId(), fromInstant, toInstant);
        if (slots.isEmpty()) {
            return 0;
        }
        List<Service> doctorServices = services.stream()
                .filter(s -> s.getSpecialty().getId().equals(doctor.getSpecialty().getId()))
                .toList();
        if (doctorServices.isEmpty()) {
            return 0;
        }

        long booked = slots.stream().filter(s -> s.getStatus() == SlotStatus.BOOKED).count();
        double ratio = booked / (double) slots.size();
        double target = DOCTOR_FILL[idx % DOCTOR_FILL.length];
        if (ratio >= target) {
            return 0;
        }
        double baseP = (target - ratio) / (1.0 - ratio);

        long totalDays = Math.max(1, ChronoUnit.DAYS.between(from, to));
        Deque<PendingReschedule> pending = new ArrayDeque<>();
        List<Slot> touched = new ArrayList<>();
        int created = 0;

        for (Slot slot : slots) {
            if (slot.getStatus() != SlotStatus.FREE) {
                continue;
            }
            Instant start = slot.getStartAt();
            while (!pending.isEmpty() && start.isAfter(pending.peek().parentStart().plusSeconds(7 * 86400L))) {
                pending.poll();
            }

            ZonedDateTime local = start.atZone(zoneId);
            LocalDate day = local.toLocalDate();
            int hour = local.getHour();
            DayOfWeek dow = local.getDayOfWeek();
            double progress = ChronoUnit.DAYS.between(from, day) / (double) totalDays;
            double p = baseP * seasonFactor(day) * (0.85 + 0.30 * progress)
                    * weekdayFactor(dow) * hourFactor(hour);
            if (rnd.nextDouble() > Math.min(0.95, p)) {
                continue;
            }

            boolean future = start.isAfter(now);
            boolean online = rnd.nextDouble() < 0.35 + 0.30 * progress;
            CreatedChannel channel = online ? CreatedChannel.ONLINE : CreatedChannel.REGISTRY;

            PendingReschedule parent = pending.peek();
            boolean isReschedule = parent != null
                    && !start.isBefore(parent.parentStart().plusSeconds(86400))
                    && rnd.nextDouble() < 0.6;
            Patient patient;
            Service service;
            Instant createdAt;
            Appointment rescheduledFrom = null;
            if (isReschedule) {
                pending.poll();
                patient = parent.patient();
                service = parent.service();
                createdAt = parent.cancelledAt();
                rescheduledFrom = parent.appointment();
            } else {
                patient = pickPatient(patients, rnd);
                service = doctorServices.get((int) (doctorServices.size() * Math.pow(rnd.nextDouble(), 2.0)));
                createdAt = future
                        ? now.minusSeconds(3600L + rnd.nextInt(7 * 86400))
                        : start.minusSeconds(86400L * (1 + rnd.nextInt(14)) + rnd.nextInt(40000));
            }

            AppointmentStatus status = pickStatus(start, now, hour, dow, online, rnd);

            Instant checkedIn = null;
            Instant startedAt = null;
            Instant finished = null;
            Instant cancelledAt = null;
            CancellationReason cancelReason = null;
            boolean asParent = false;

            switch (status) {
                case CANCELLED -> {
                    asParent = !future && rnd.nextDouble() < 0.30;
                    cancelledAt = start.minusSeconds(3600L * (1 + rnd.nextInt(72)));
                    if (!cancelledAt.isAfter(createdAt)) {
                        cancelledAt = createdAt.plusSeconds(1800);
                    }
                    if (cancelledAt.isAfter(now)) {
                        cancelledAt = now;
                    }
                    cancelReason = asParent
                            ? reasons.get(Math.min(3, reasons.size() - 1))
                            : reasons.get((int) (reasons.size() * Math.pow(rnd.nextDouble(), 1.6)));
                }
                case CHECKED_IN, IN_PROGRESS, COMPLETED -> {
                    boolean missing = status == AppointmentStatus.COMPLETED && rnd.nextDouble() < 0.08;
                    if (!missing) {
                        if (status == AppointmentStatus.CHECKED_IN) {
                            checkedIn = start.minusSeconds(180L + rnd.nextInt(1020));
                        } else {
                            long wait = waitSeconds(hour, idx, dow, rnd);
                            double delayMin = rnd.nextGaussian() * 3.0 + 0.45 * wait / 60.0;
                            delayMin = Math.min(60.0, Math.max(-5.0, delayMin));
                            startedAt = start.plusSeconds(Math.round(delayMin * 60));
                            if (startedAt.isAfter(now)) {
                                startedAt = now;
                            }
                            checkedIn = startedAt.minusSeconds(wait);
                            if (status == AppointmentStatus.COMPLETED) {
                                finished = startedAt.plusSeconds(480L + rnd.nextInt(1800));
                            }
                        }
                    }
                }
                default -> { }
            }

            slot.setStatus(status == AppointmentStatus.CANCELLED ? SlotStatus.FREE : SlotStatus.BOOKED);
            touched.add(slot);

            Appointment a = new Appointment();
            a.setPatient(patient);
            a.setDoctor(doctor);
            a.setSlot(slot);
            a.setService(service);
            a.setStatus(status);
            a.setCreatedChannel(channel);
            a.setCreatedAt(createdAt);
            a.setReason("Демо-запись");
            a.setCheckedInAt(checkedIn);
            a.setStartedAt(startedAt);
            a.setFinishedAt(finished);
            a.setCancelledAt(cancelledAt);
            a.setCancellationReason(cancelReason);
            if (rescheduledFrom != null) {
                a.setRescheduledFrom(rescheduledFrom);
            }
            appointmentRepository.save(a);

            addHistory(a, null, AppointmentStatus.BOOKED, createdAt);
            switch (status) {
                case CONFIRMED -> addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.CONFIRMED,
                        earlier(now, createdAt.plusSeconds(3600)));
                case CANCELLED -> addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.CANCELLED, cancelledAt);
                case NO_SHOW -> addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.NO_SHOW,
                        start.plusSeconds(900L + rnd.nextInt(600)));
                case CHECKED_IN -> addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.CHECKED_IN, checkedIn);
                case IN_PROGRESS -> {
                    addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.CHECKED_IN, checkedIn);
                    addHistory(a, AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS, startedAt);
                }
                case COMPLETED -> {
                    if (checkedIn != null) {
                        addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.CHECKED_IN, checkedIn);
                        addHistory(a, AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS, startedAt);
                        addHistory(a, AppointmentStatus.IN_PROGRESS, AppointmentStatus.COMPLETED, finished);
                    } else {
                        addHistory(a, AppointmentStatus.BOOKED, AppointmentStatus.COMPLETED,
                                start.plusSeconds(1800));
                    }
                }
                default -> { }
            }

            if (asParent) {
                pending.add(new PendingReschedule(a, patient, service, start, cancelledAt));
            }
            created++;
        }

        if (!touched.isEmpty()) {
            slotRepository.saveAll(touched);
        }
        log.info("Demo enrich: doctor {} (fill {} → target {}) +{} appointments",
                doctor.getId(), String.format("%.2f", ratio), String.format("%.2f", target), created);
        return created;
    }

    private AppointmentStatus pickStatus(Instant start, Instant now, int hour, DayOfWeek dow,
                                         boolean online, Random rnd) {
        double r = rnd.nextDouble();
        if (start.isAfter(now)) {
            if (r < 0.07) {
                return AppointmentStatus.CANCELLED;
            }
            if (r < 0.50) {
                return AppointmentStatus.CONFIRMED;
            }
            return AppointmentStatus.BOOKED;
        }
        double cancelP = 0.09 + (dow == DayOfWeek.MONDAY ? 0.03 : 0.0) + (hour >= 14 ? 0.02 : 0.0);
        if (r < cancelP) {
            return AppointmentStatus.CANCELLED;
        }
        long minutesSince = Duration.between(start, now).toMinutes();
        if (minutesSince < 120) {
            return rnd.nextDouble() < 0.45 ? AppointmentStatus.CHECKED_IN : AppointmentStatus.IN_PROGRESS;
        }
        double noShowP = 0.05 + (online ? 0.03 : 0.0) + (hour >= 13 ? 0.02 : 0.0);
        if (r < cancelP + noShowP) {
            return AppointmentStatus.NO_SHOW;
        }
        return AppointmentStatus.COMPLETED;
    }

    /** Ожидание после регистрации: чаще короткое, иногда долгое; утром и по понедельникам дольше. */
    private long waitSeconds(int hour, int doctorIdx, DayOfWeek dow, Random rnd) {
        double mean = 4.0 + (doctorIdx % 4) * 1.5;
        if (hour >= 9 && hour <= 11) {
            mean += 6.0;
        } else if (hour == 12) {
            mean += 3.5;
        } else if (hour >= 13) {
            mean += 1.5;
        }
        if (dow == DayOfWeek.MONDAY) {
            mean += 2.0;
        }
        double minutes = -Math.log(1.0 - rnd.nextDouble()) * mean;
        minutes = Math.min(75.0, Math.max(1.0, minutes));
        return Math.round(minutes * 60);
    }

    private double seasonFactor(LocalDate day) {
        return switch (day.getMonthValue()) {
            case 11, 12, 1, 2, 3 -> 1.20;
            case 10, 4 -> 1.05;
            case 5 -> 0.90;
            default -> 0.80;
        };
    }

    private double weekdayFactor(DayOfWeek dow) {
        return switch (dow) {
            case MONDAY -> 1.30;
            case TUESDAY -> 1.05;
            case WEDNESDAY -> 0.95;
            case THURSDAY -> 0.90;
            case FRIDAY -> 0.80;
            default -> 0.50;
        };
    }

    private double hourFactor(int hour) {
        if (hour < 9) {
            return 1.05;
        }
        if (hour <= 11) {
            return 1.40;
        }
        if (hour == 12) {
            return 1.00;
        }
        return 0.55;
    }

    private Patient pickPatient(List<Patient> patients, Random rnd) {
        return patients.get((int) (patients.size() * Math.pow(rnd.nextDouble(), 1.6)));
    }

    private Instant earlier(Instant a, Instant b) {
        return a.isBefore(b) ? a : b;
    }

    private void addHistory(Appointment a, AppointmentStatus from, AppointmentStatus to, Instant at) {
        AppointmentStatusHistory h = new AppointmentStatusHistory();
        h.setAppointment(a);
        h.setFromStatus(from);
        h.setToStatus(to);
        h.setChangedAt(at);
        historyRepository.save(h);
    }

    private List<Patient> topUpPatients(Random rnd) {
        String[][] last = {
                {"Смирнов", "Смирнова"}, {"Кузнецов", "Кузнецова"}, {"Попов", "Попова"},
                {"Васильев", "Васильева"}, {"Павлов", "Павлова"}, {"Семёнов", "Семёнова"},
                {"Голубев", "Голубева"}, {"Виноградов", "Виноградова"}, {"Богданов", "Богданова"},
                {"Воробьёв", "Воробьёва"}, {"Фролов", "Фролова"}, {"Михайлов", "Михайлова"},
                {"Беляев", "Беляева"}, {"Тарасов", "Тарасова"}, {"Белов", "Белова"},
                {"Комаров", "Комарова"}, {"Орлов", "Орлова"}, {"Макаров", "Макарова"},
                {"Никитин", "Никитина"}, {"Захаров", "Захарова"}, {"Зайцев", "Зайцева"},
                {"Соловьёв", "Соловьёва"}, {"Борисов", "Борисова"}, {"Яковлев", "Яковлева"},
                {"Григорьев", "Григорьева"}, {"Романов", "Романова"}, {"Сорокин", "Сорокина"},
                {"Ковалёв", "Ковалёва"}, {"Лазарев", "Лазарева"}, {"Мельников", "Мельникова"}
        };
        String[] firstM = {"Артём", "Максим", "Иван", "Даниил", "Никита", "Егор", "Михаил", "Роман",
                "Андрей", "Сергей", "Владимир", "Павел", "Кирилл", "Денис", "Олег", "Виктор"};
        String[] firstF = {"Анна", "Мария", "Екатерина", "Дарья", "Полина", "Виктория", "Алина", "София",
                "Ольга", "Наталья", "Елена", "Ирина", "Татьяна", "Юлия", "Светлана", "Валерия"};
        String[] midM = {"Александрович", "Иванович", "Сергеевич", "Дмитриевич", "Андреевич",
                "Николаевич", "Павлович", "Викторович"};
        String[] midF = {"Александровна", "Ивановна", "Сергеевна", "Дмитриевна", "Андреевна",
                "Николаевна", "Павловна", "Викторовна"};
        String[] operators = {"29", "33", "44", "25"};

        long existing = patientRepository.count();
        for (long i = existing; i < TARGET_PATIENTS; i++) {
            boolean female = rnd.nextBoolean();
            String[] surname = last[rnd.nextInt(last.length)];
            Patient p = new Patient();
            p.setLastName(female ? surname[1] : surname[0]);
            p.setFirstName(female ? firstF[rnd.nextInt(firstF.length)] : firstM[rnd.nextInt(firstM.length)]);
            p.setMiddleName(female ? midF[rnd.nextInt(midF.length)] : midM[rnd.nextInt(midM.length)]);
            p.setBirthDate(LocalDate.of(1945 + rnd.nextInt(64), 1 + rnd.nextInt(12), 1 + rnd.nextInt(28)));
            p.setPhone("+375" + operators[rnd.nextInt(operators.length)]
                    + String.format("%07d", 2000000 + (int) i));
            patientRepository.save(p);
        }
        return patientRepository.findAll(Sort.by("id"));
    }
}
