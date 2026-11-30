package by.bsuir.clinicslot.demo;

import by.bsuir.clinicslot.config.ClinicSlotProperties;
import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.AppointmentStatusHistory;
import by.bsuir.clinicslot.domain.Cabinet;
import by.bsuir.clinicslot.domain.CancellationReason;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.DoctorScheduleRule;
import by.bsuir.clinicslot.domain.Patient;
import by.bsuir.clinicslot.domain.Service;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.Specialty;
import by.bsuir.clinicslot.domain.User;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.CancellationInitiator;
import by.bsuir.clinicslot.domain.enums.CreatedChannel;
import by.bsuir.clinicslot.domain.enums.Role;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.repository.AppointmentStatusHistoryRepository;
import by.bsuir.clinicslot.repository.CabinetRepository;
import by.bsuir.clinicslot.repository.CancellationReasonRepository;
import by.bsuir.clinicslot.repository.ClinicSettingRepository;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.DoctorScheduleRuleRepository;
import by.bsuir.clinicslot.repository.PatientRepository;
import by.bsuir.clinicslot.repository.ServiceRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.repository.SpecialtyRepository;
import by.bsuir.clinicslot.repository.UserRepository;
import by.bsuir.clinicslot.domain.ClinicSetting;
import by.bsuir.clinicslot.service.SlotGenerationService;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("demo")
@Order(2)
public class DemoDataLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataLoader.class);
    private static final String SEED_FLAG = "demo.seed.completed";

    private final SpecialtyRepository specialtyRepository;
    private final CabinetRepository cabinetRepository;
    private final ServiceRepository serviceRepository;
    private final CancellationReasonRepository cancellationReasonRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final DoctorScheduleRuleRepository ruleRepository;
    private final SlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentStatusHistoryRepository historyRepository;
    private final ClinicSettingRepository clinicSettingRepository;
    private final SlotGenerationService slotGenerationService;
    private final PasswordEncoder passwordEncoder;
    private final ClinicSlotProperties properties;
    private final ZoneId zoneId;
    private final Clock clock;

    public DemoDataLoader(SpecialtyRepository specialtyRepository,
                          CabinetRepository cabinetRepository,
                          ServiceRepository serviceRepository,
                          CancellationReasonRepository cancellationReasonRepository,
                          DoctorRepository doctorRepository,
                          PatientRepository patientRepository,
                          UserRepository userRepository,
                          DoctorScheduleRuleRepository ruleRepository,
                          SlotRepository slotRepository,
                          AppointmentRepository appointmentRepository,
                          AppointmentStatusHistoryRepository historyRepository,
                          ClinicSettingRepository clinicSettingRepository,
                          SlotGenerationService slotGenerationService,
                          PasswordEncoder passwordEncoder,
                          ClinicSlotProperties properties,
                          ZoneId zoneId,
                          Clock clock) {
        this.specialtyRepository = specialtyRepository;
        this.cabinetRepository = cabinetRepository;
        this.serviceRepository = serviceRepository;
        this.cancellationReasonRepository = cancellationReasonRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.ruleRepository = ruleRepository;
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.historyRepository = historyRepository;
        this.clinicSettingRepository = clinicSettingRepository;
        this.slotGenerationService = slotGenerationService;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
        this.zoneId = zoneId;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (clinicSettingRepository.findById(SEED_FLAG).isPresent()) {
            log.info("Demo seed already applied — skip");
            return;
        }
        log.info("Starting demo seed…");
        Random rnd = new Random(42);

        LocalDate ref = properties.getDemoReferenceDate() != null && !properties.getDemoReferenceDate().isBlank()
                ? LocalDate.parse(properties.getDemoReferenceDate())
                : LocalDate.now(clock);

        List<Specialty> specialties = seedSpecialties();
        List<Cabinet> cabinets = seedCabinets();
        List<Service> services = seedServices(specialties);
        List<CancellationReason> reasons = seedReasons();
        List<Doctor> doctors = seedDoctors(specialties, cabinets);
        seedRules(doctors, ref);
        List<Patient> patients = seedPatients(rnd);
        seedUsers(doctors, patients);

        LocalDate historyFrom = ref.minusMonths(12);
        LocalDate aheadTo = ref.plusDays(30);
        for (Doctor d : doctors) {
            slotGenerationService.generateForDoctor(d.getId(), historyFrom, aheadTo);
        }

        seedAppointments(doctors, patients, services, reasons, rnd, ref);
        seedAnalyticsFixture(doctors.getFirst(), patients.getFirst(), services, reasons, ref);

        ClinicSetting flag = new ClinicSetting();
        flag.setSettingKey(SEED_FLAG);
        flag.setSettingValue("true");
        clinicSettingRepository.save(flag);
        log.info("Demo seed completed");
    }

    private List<Specialty> seedSpecialties() {
        String[] names = {"Терапия", "Кардиология", "Неврология", "Отоларингология", "Офтальмология", "Хирургия"};
        List<Specialty> list = new ArrayList<>();
        for (String name : names) {
            Specialty s = specialtyRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                Specialty n = new Specialty();
                n.setName(name);
                return specialtyRepository.save(n);
            });
            list.add(s);
        }
        return list;
    }

    private List<Cabinet> seedCabinets() {
        List<Cabinet> list = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            final String number = "10" + i;
            final int floor = (i <= 4) ? 1 : 2;
            Cabinet c = cabinetRepository.findByNumber(number).orElseGet(() -> {
                Cabinet n = new Cabinet();
                n.setNumber(number);
                n.setFloor(floor);
                return cabinetRepository.save(n);
            });
            list.add(c);
        }
        return list;
    }

    private List<Service> seedServices(List<Specialty> specialties) {
        String[][] defs = {
                {"Приём терапевта", "0", "20"},
                {"Повторный приём терапевта", "0", "15"},
                {"ЭКГ", "1", "20"},
                {"Приём кардиолога", "1", "30"},
                {"Холтер", "1", "40"},
                {"Приём невролога", "2", "30"},
                {"ЭЭГ", "2", "45"},
                {"Приём ЛОР", "3", "20"},
                {"Промывание", "3", "15"},
                {"Приём офтальмолога", "4", "25"},
                {"Проверка зрения", "4", "15"},
                {"Приём хирурга", "5", "30"},
                {"Перевязка", "5", "15"},
                {"Консультация", "0", "20"},
                {"Справка", "0", "10"}
        };
        List<Service> list = new ArrayList<>();
        for (String[] d : defs) {
            Specialty sp = specialties.get(Integer.parseInt(d[1]));
            Service s = new Service();
            s.setName(d[0]);
            s.setSpecialty(sp);
            s.setDurationMinutes(Integer.parseInt(d[2]));
            list.add(serviceRepository.save(s));
        }
        return list;
    }

    private List<CancellationReason> seedReasons() {
        Object[][] defs = {
                {"Пациент передумал", CancellationInitiator.PATIENT},
                {"Болезнь пациента", CancellationInitiator.PATIENT},
                {"Неудобное время", CancellationInitiator.PATIENT},
                {"Перенос", CancellationInitiator.CLINIC},
                {"Врач заболел", CancellationInitiator.CLINIC},
                {"Техническая причина", CancellationInitiator.CLINIC}
        };
        List<CancellationReason> list = new ArrayList<>();
        for (Object[] d : defs) {
            CancellationReason r = cancellationReasonRepository.findByNameIgnoreCase((String) d[0])
                    .orElseGet(() -> {
                        CancellationReason n = new CancellationReason();
                        n.setName((String) d[0]);
                        n.setInitiator((CancellationInitiator) d[1]);
                        return cancellationReasonRepository.save(n);
                    });
            list.add(r);
        }
        return list;
    }

    private List<Doctor> seedDoctors(List<Specialty> specialties, List<Cabinet> cabinets) {
        String[][] names = {
                {"Иванов", "Алексей", "Петрович"},
                {"Петрова", "Мария", "Ивановна"},
                {"Сидоров", "Игорь", "Сергеевич"},
                {"Козлова", "Елена", "Викторовна"},
                {"Морозов", "Дмитрий", "Александрович"},
                {"Новикова", "Ольга", "Николаевна"},
                {"Волков", "Андрей", "Павлович"},
                {"Лебедева", "Анна", "Юрьевна"},
                {"Соколов", "Кирилл", "Олегович"},
                {"Фёдорова", "Татьяна", "Васильевна"}
        };
        List<Doctor> list = new ArrayList<>();
        for (int i = 0; i < names.length; i++) {
            Doctor d = new Doctor();
            d.setLastName(names[i][0]);
            d.setFirstName(names[i][1]);
            d.setMiddleName(names[i][2]);
            d.setSpecialty(specialties.get(i % specialties.size()));
            d.setCabinet(cabinets.get(i % cabinets.size()));
            list.add(doctorRepository.save(d));
        }
        return list;
    }

    private void seedRules(List<Doctor> doctors, LocalDate ref) {
        LocalDate validFrom = ref.minusMonths(14);
        for (int i = 0; i < doctors.size(); i++) {
            Doctor d = doctors.get(i);
            for (short wd = 1; wd <= 5; wd++) {
                DoctorScheduleRule rule = new DoctorScheduleRule();
                rule.setDoctor(d);
                rule.setWeekday(wd);
                boolean peak = (wd == 1 || wd == 5) && i % 3 != 2;
                rule.setStartTime(peak ? LocalTime.of(8, 0) : LocalTime.of(9, 0));
                rule.setEndTime(peak ? LocalTime.of(15, 0) : LocalTime.of(14, 0));
                rule.setSlotMinutes(i % 2 == 0 ? 20 : 30);
                rule.setValidFrom(validFrom);
                ruleRepository.save(rule);
            }
        }
    }

    private List<Patient> seedPatients(Random rnd) {
        String[] last = {"Смирнов", "Кузнецов", "Попов", "Васильев", "Павлов", "Семёнов", "Голубев",
                "Виноградов", "Богданов", "Воробьёв", "Фролов", "Михайлов", "Беляев", "Тарасов", "Белов"};
        String[] firstM = {"Артём", "Максим", "Иван", "Даниил", "Никита", "Егор", "Михаил", "Роман"};
        String[] firstF = {"Анна", "Мария", "Екатерина", "Дарья", "Полина", "Виктория", "Алина", "София"};
        String[] midM = {"Александрович", "Иванович", "Сергеевич", "Дмитриевич"};
        String[] midF = {"Александровна", "Ивановна", "Сергеевна", "Дмитриевна"};
        List<Patient> list = new ArrayList<>();
        for (int i = 0; i < 60; i++) {
            boolean female = i % 2 == 0;
            Patient p = new Patient();
            p.setLastName(last[i % last.length]);
            p.setFirstName(female ? firstF[i % firstF.length] : firstM[i % firstM.length]);
            p.setMiddleName(female ? midF[i % midF.length] : midM[i % midM.length]);
            p.setBirthDate(LocalDate.of(1970 + rnd.nextInt(40), 1 + rnd.nextInt(12), 1 + rnd.nextInt(28)));
            p.setPhone("+37529" + String.format("%07d", 1000000 + i));
            list.add(patientRepository.save(p));
        }
        return list;
    }

    private void seedUsers(List<Doctor> doctors, List<Patient> patients) {
        String hash = passwordEncoder.encode(properties.getDemoPassword());
        ensureUser("admin", hash, Role.ADMIN, null, null);
        ensureUser("registrar", hash, Role.REGISTRAR, null, null);
        ensureUser("doctor1", hash, Role.DOCTOR, doctors.getFirst(), null);
        ensureUser("patient1", hash, Role.PATIENT, null, patients.getFirst());
    }

    private void ensureUser(String username, String hash, Role role, Doctor doctor, Patient patient) {
        if (userRepository.existsByUsername(username)) {
            return;
        }
        User u = new User();
        u.setUsername(username);
        u.setPasswordHash(hash);
        u.setRole(role);
        u.setEnabled(true);
        u.setDoctor(doctor);
        u.setPatient(patient);
        userRepository.save(u);
    }

    private void seedAppointments(List<Doctor> doctors, List<Patient> patients, List<Service> services,
                                  List<CancellationReason> reasons, Random rnd, LocalDate ref) {
        int target = 3000;
        int created = 0;
        Instant now = ref.atTime(12, 0).atZone(zoneId).toInstant();

        for (Doctor doctor : doctors) {
            if (created >= target) {
                break;
            }
            List<Slot> slots = slotRepository.findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(
                    doctor.getId(),
                    ref.minusMonths(12).atStartOfDay(zoneId).toInstant(),
                    ref.plusDays(30).atStartOfDay(zoneId).toInstant());
            List<Service> doctorServices = services.stream()
                    .filter(s -> s.getSpecialty().getId().equals(doctor.getSpecialty().getId()))
                    .toList();
            if (doctorServices.isEmpty()) {
                continue;
            }

            // Load patterns: first doctors denser
            double fillRate = 0.35 + (doctors.indexOf(doctor) % 5) * 0.08;
            for (Slot slot : slots) {
                if (created >= target) {
                    break;
                }
                if (slot.getStatus() != SlotStatus.FREE) {
                    continue;
                }
                boolean morning = slot.getStartAt().atZone(zoneId).getHour() < 11;
                double p = fillRate * (morning ? 1.35 : 0.85);
                if (rnd.nextDouble() > p) {
                    continue;
                }

                Patient patient = patients.get(rnd.nextInt(patients.size()));
                Service service = doctorServices.get(rnd.nextInt(doctorServices.size()));
                AppointmentStatus status = pickStatus(slot.getStartAt(), now, rnd);
                CreatedChannel channel = rnd.nextDouble() < 0.55 ? CreatedChannel.ONLINE : CreatedChannel.REGISTRY;

                slot.setStatus(SlotStatus.BOOKED);
                Appointment a = new Appointment();
                a.setPatient(patient);
                a.setDoctor(doctor);
                a.setSlot(slot);
                a.setService(service);
                a.setStatus(status);
                a.setCreatedChannel(channel);
                a.setCreatedAt(slot.getStartAt().minusSeconds(86400L * (1 + rnd.nextInt(14))));
                a.setReason("Демо-запись");

                if (status == AppointmentStatus.CANCELLED) {
                    a.setCancelledAt(slot.getStartAt().minusSeconds(3600L * (1 + rnd.nextInt(48))));
                    a.setCancellationReason(reasons.get(rnd.nextInt(reasons.size())));
                    if (rnd.nextBoolean()) {
                        slot.setStatus(SlotStatus.FREE);
                    }
                }
                if (status == AppointmentStatus.CHECKED_IN || status == AppointmentStatus.IN_PROGRESS
                        || status == AppointmentStatus.COMPLETED) {
                    if (rnd.nextDouble() > 0.15) {
                        a.setCheckedInAt(slot.getStartAt().minusSeconds(600 + rnd.nextInt(1800)));
                    }
                }
                if (status == AppointmentStatus.IN_PROGRESS || status == AppointmentStatus.COMPLETED) {
                    if (a.getCheckedInAt() != null && rnd.nextDouble() > 0.1) {
                        long wait = morning ? (300 + rnd.nextInt(1500)) : (120 + rnd.nextInt(600));
                        a.setStartedAt(a.getCheckedInAt().plusSeconds(wait));
                    }
                }
                if (status == AppointmentStatus.COMPLETED && a.getStartedAt() != null) {
                    a.setFinishedAt(a.getStartedAt().plusSeconds(600 + rnd.nextInt(1800)));
                }

                appointmentRepository.save(a);
                AppointmentStatusHistory h = new AppointmentStatusHistory();
                h.setAppointment(a);
                h.setFromStatus(null);
                h.setToStatus(AppointmentStatus.BOOKED);
                h.setChangedAt(a.getCreatedAt());
                historyRepository.save(h);
                if (status != AppointmentStatus.BOOKED) {
                    AppointmentStatusHistory h2 = new AppointmentStatusHistory();
                    h2.setAppointment(a);
                    h2.setFromStatus(AppointmentStatus.BOOKED);
                    h2.setToStatus(status);
                    h2.setChangedAt(a.getCancelledAt() != null ? a.getCancelledAt()
                            : (a.getFinishedAt() != null ? a.getFinishedAt() : slot.getStartAt()));
                    historyRepository.save(h2);
                }
                created++;

                // occasional reschedule chain
                if (status == AppointmentStatus.CANCELLED && rnd.nextDouble() < 0.15 && created < target) {
                    // mark as reschedule parent by creating a child later if free slot exists — skipped for simplicity density
                }
            }
            slotRepository.saveAll(slots.stream().filter(s -> s.getStatus() == SlotStatus.BOOKED
                    || s.getStatus() == SlotStatus.FREE).toList());
        }
        log.info("Demo appointments created: {}", created);
    }

    private AppointmentStatus pickStatus(Instant startAt, Instant now, Random rnd) {
        if (startAt.isAfter(now)) {
            double r = rnd.nextDouble();
            if (r < 0.1) {
                return AppointmentStatus.CANCELLED;
            }
            if (r < 0.45) {
                return AppointmentStatus.CONFIRMED;
            }
            return AppointmentStatus.BOOKED;
        }
        double r = rnd.nextDouble();
        if (r < 0.12) {
            return AppointmentStatus.CANCELLED;
        }
        if (r < 0.20) {
            return AppointmentStatus.NO_SHOW;
        }
        if (r < 0.75) {
            return AppointmentStatus.COMPLETED;
        }
        if (r < 0.85) {
            return AppointmentStatus.CHECKED_IN;
        }
        return AppointmentStatus.IN_PROGRESS;
    }

    /** Small fixed fixture with known analytics values for one day. */
    private void seedAnalyticsFixture(Doctor doctor, Patient patient, List<Service> services,
                                      List<CancellationReason> reasons, LocalDate ref) {
        LocalDate day = ref.minusDays(7);
        Service service = services.stream()
                .filter(s -> s.getSpecialty().getId().equals(doctor.getSpecialty().getId()))
                .findFirst().orElse(services.getFirst());

        // Create 10 synthetic slots at fixed times if missing (09:00, 09:30, …)
        for (int i = 0; i < 10; i++) {
            LocalTime time = LocalTime.of(9, 0).plusMinutes(i * 30L);
            Instant start = day.atTime(time).atZone(zoneId).toInstant();
            Instant end = start.plusSeconds(30 * 60);
            final Instant slotStart = start;
            final Instant slotEnd = end;
            Slot slot = slotRepository.findByDoctorIdAndStartAt(doctor.getId(), slotStart).orElseGet(() -> {
                Slot s = new Slot();
                s.setDoctor(doctor);
                s.setStartAt(slotStart);
                s.setEndAt(slotEnd);
                s.setStatus(SlotStatus.FREE);
                return slotRepository.save(s);
            });
            if (i < 6) {
                // 6 completed with waits: 5,10,15,20,25,30 → mean 17.5 median 17.5
                bookFixture(slot, patient, doctor, service, AppointmentStatus.COMPLETED,
                        start.minusSeconds(600), start.plusSeconds((5L + i * 5) * 60),
                        start.plusSeconds((5L + i * 5) * 60 + 900), null, null);
            } else if (i == 6) {
                bookFixture(slot, patient, doctor, service, AppointmentStatus.CANCELLED,
                        null, null, null, start.minusSeconds(7200), reasons.getFirst());
            } else if (i == 7) {
                Appointment parent = bookFixture(slot, patient, doctor, service, AppointmentStatus.CANCELLED,
                        null, null, null, start.minusSeconds(3600), reasons.get(3));
                // child reschedule on next free — skip if no slot; mark via second appointment linking
                Instant childStart = day.atTime(16, 0).atZone(zoneId).toInstant();
                Slot childSlot = slotRepository.findByDoctorIdAndStartAt(doctor.getId(), childStart).orElseGet(() -> {
                    Slot s = new Slot();
                    s.setDoctor(doctor);
                    s.setStartAt(childStart);
                    s.setEndAt(childStart.plusSeconds(1800));
                    s.setStatus(SlotStatus.FREE);
                    return slotRepository.save(s);
                });
                Appointment child = bookFixture(childSlot, patient, doctor, service, AppointmentStatus.COMPLETED,
                        childStart.minusSeconds(300), childStart.plusSeconds(300),
                        childStart.plusSeconds(1200), null, null);
                child.setRescheduledFrom(parent);
                appointmentRepository.save(child);
            } else if (i == 8) {
                bookFixture(slot, patient, doctor, service, AppointmentStatus.NO_SHOW,
                        null, null, null, null, null);
            } else {
                // waiting without timestamps — COMPLETED but no check-in/start
                bookFixture(slot, patient, doctor, service, AppointmentStatus.COMPLETED,
                        null, null, null, null, null);
            }
        }
    }

    private Appointment bookFixture(Slot slot, Patient patient, Doctor doctor, Service service,
                                    AppointmentStatus status, Instant checkedIn, Instant started,
                                    Instant finished, Instant cancelled, CancellationReason reason) {
        slot.setStatus(status == AppointmentStatus.CANCELLED && reason != null && slot.getStatus() != SlotStatus.BOOKED
                ? SlotStatus.FREE : SlotStatus.BOOKED);
        if (status == AppointmentStatus.CANCELLED) {
            slot.setStatus(SlotStatus.FREE);
        } else {
            slot.setStatus(SlotStatus.BOOKED);
        }
        slotRepository.save(slot);
        Appointment a = new Appointment();
        a.setPatient(patient);
        a.setDoctor(doctor);
        a.setSlot(slot);
        a.setService(service);
        a.setStatus(status);
        a.setCreatedChannel(CreatedChannel.REGISTRY);
        a.setCreatedAt(slot.getStartAt().minusSeconds(86400));
        a.setCheckedInAt(checkedIn);
        a.setStartedAt(started);
        a.setFinishedAt(finished);
        a.setCancelledAt(cancelled);
        a.setCancellationReason(reason);
        return appointmentRepository.save(a);
    }
}
