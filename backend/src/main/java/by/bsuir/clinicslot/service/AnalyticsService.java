package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.analytics.AnalyticsMath;
import by.bsuir.clinicslot.config.ClinicSlotProperties;
import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.domain.Doctor;
import by.bsuir.clinicslot.domain.Slot;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import by.bsuir.clinicslot.dto.AnalyticsDtos.AnalyticsPanel;
import by.bsuir.clinicslot.dto.AnalyticsDtos.Card;
import by.bsuir.clinicslot.dto.AnalyticsDtos.Comparison;
import by.bsuir.clinicslot.dto.AnalyticsDtos.Series;
import by.bsuir.clinicslot.dto.AnalyticsDtos.SeriesPoint;
import by.bsuir.clinicslot.dto.AnalyticsDtos.TableRow;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.repository.DoctorRepository;
import by.bsuir.clinicslot.repository.SlotRepository;
import by.bsuir.clinicslot.service.PeriodUtils.InstantRange;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnalyticsService {

    private final AppointmentRepository appointmentRepository;
    private final SlotRepository slotRepository;
    private final DoctorRepository doctorRepository;
    private final ClinicSlotProperties properties;
    private final ZoneId zoneId;
    private final Clock clock;

    public AnalyticsService(AppointmentRepository appointmentRepository,
                            SlotRepository slotRepository,
                            DoctorRepository doctorRepository,
                            ClinicSlotProperties properties,
                            ZoneId zoneId,
                            Clock clock) {
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.doctorRepository = doctorRepository;
        this.properties = properties;
        this.zoneId = zoneId;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AnalyticsPanel overview(LocalDate dateFrom, LocalDate dateTo) {
        InstantRange range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        InstantRange prev = PeriodUtils.previousEqualPeriod(dateFrom, dateTo, zoneId);
        List<Appointment> current = load(range);
        List<Appointment> previous = load(prev);

        long total = current.size();
        long completed = current.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        Set<Long> patients = current.stream().map(a -> a.getPatient().getId()).collect(Collectors.toSet());
        double avgLoad = averageClinicLoad(range);

        long prevTotal = previous.size();
        long prevCompleted = previous.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();

        List<Card> cards = List.of(
                card("totalAppointments", "Записей всего", total, null, prevTotal),
                card("completed", "Состоявшихся", completed, null, prevCompleted),
                card("uniquePatients", "Уникальных пациентов", patients.size(), null,
                        previous.stream().map(a -> a.getPatient().getId()).collect(Collectors.toSet()).size()),
                card("avgLoad", "Средняя загрузка слотов", round1(avgLoad), "%",
                        averageClinicLoad(prev))
        );

        Map<String, long[]> byWeek = new LinkedHashMap<>();
        WeekFields wf = WeekFields.of(Locale.forLanguageTag("ru"));
        for (Appointment a : current) {
            LocalDate d = a.getSlot().getStartAt().atZone(zoneId).toLocalDate();
            String key = d.get(wf.weekBasedYear()) + "-W" + String.format("%02d", d.get(wf.weekOfWeekBasedYear()));
            long[] counts = byWeek.computeIfAbsent(key, k -> new long[2]);
            counts[0]++;
            if (a.getStatus() == AppointmentStatus.COMPLETED) {
                counts[1]++;
            }
        }
        Series weekly = new Series("byWeek", "Динамика по неделям",
                byWeek.entrySet().stream()
                        .map(e -> new SeriesPoint(e.getKey(), e.getValue()[0],
                                Map.of("completed", e.getValue()[1])))
                        .toList());

        Map<String, Long> bySpecialty = new LinkedHashMap<>();
        for (Appointment a : current) {
            bySpecialty.merge(a.getDoctor().getSpecialty().getName(), 1L, Long::sum);
        }
        Series specialties = new Series("bySpecialty", "По специальностям",
                bySpecialty.entrySet().stream()
                        .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                        .map(e -> point(e.getKey(), e.getValue())).toList());

        Map<String, Long> byDow = new LinkedHashMap<>();
        for (DayOfWeek dow : DayOfWeek.values()) {
            byDow.put(dow.getDisplayName(java.time.format.TextStyle.SHORT, Locale.forLanguageTag("ru")), 0L);
        }
        for (Appointment a : current) {
            DayOfWeek dow = a.getSlot().getStartAt().atZone(zoneId).getDayOfWeek();
            String label = dow.getDisplayName(java.time.format.TextStyle.SHORT, Locale.forLanguageTag("ru"));
            byDow.merge(label, 1L, Long::sum);
        }
        Series dowSeries = new Series("byWeekday", "По дням недели",
                byDow.entrySet().stream().map(e -> point(e.getKey(), e.getValue())).toList());

        Map<String, long[]> dayAgg = new LinkedHashMap<>();
        for (Appointment a : current) {
            String day = a.getSlot().getStartAt().atZone(zoneId).toLocalDate().toString();
            String doctor = a.getDoctor().fullName();
            String specialty = a.getDoctor().getSpecialty().getName();
            String key = day + "|" + doctor + "|" + specialty;
            long[] counts = dayAgg.computeIfAbsent(key, k -> new long[3]);
            counts[0]++;
            if (a.getStatus() == AppointmentStatus.COMPLETED) {
                counts[1]++;
            }
            if (a.getStatus() == AppointmentStatus.CANCELLED) {
                counts[2]++;
            }
        }
        List<TableRow> overviewRows = new ArrayList<>();
        for (Map.Entry<String, long[]> e : dayAgg.entrySet()) {
            String[] parts = e.getKey().split("\\|", 3);
            Map<String, Object> cells = new LinkedHashMap<>();
            cells.put("date", parts[0]);
            cells.put("doctor", parts[1]);
            cells.put("specialty", parts[2]);
            cells.put("appointments", e.getValue()[0]);
            cells.put("completed", e.getValue()[1]);
            cells.put("cancelled", e.getValue()[2]);
            overviewRows.add(new TableRow(cells));
        }
        overviewRows.sort(Comparator.comparing(r -> String.valueOf(r.cells().get("date"))));

        return new AnalyticsPanel("overview", cards, List.of(weekly, specialties, dowSeries), overviewRows,
                List.of("Записей всего исключает CANCELLED из-за переноса (D002)",
                        "Период по slot.start_at, Europe/Minsk",
                        "extras.completed в серии byWeek — состоявшиеся приёмы"));
    }

    @Transactional(readOnly = true)
    public AnalyticsPanel doctorLoad(LocalDate dateFrom, LocalDate dateTo) {
        InstantRange range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        List<Doctor> doctors = doctorRepository.findCatalog(null, true);
        List<Double> loads = new ArrayList<>();
        int high = 0;
        int low = 0;
        long freeSlots = 0;
        List<SeriesPoint> doctorPoints = new ArrayList<>();
        List<TableRow> rows = new ArrayList<>();

        for (Doctor d : doctors) {
            LoadStats stats = doctorLoadStats(d.getId(), range);
            loads.add(stats.loadPercent());
            if (stats.loadPercent() > properties.getLoadHighThreshold()) {
                high++;
            }
            if (stats.loadPercent() < properties.getLoadLowThreshold()) {
                low++;
            }
            freeSlots += stats.free();
            doctorPoints.add(point(d.fullName(), round1(stats.loadPercent())));
            Map<String, Object> cells = new LinkedHashMap<>();
            cells.put("doctorId", d.getId());
            cells.put("doctor", d.fullName());
            cells.put("load", round1(stats.loadPercent()));
            cells.put("occupied", stats.occupied());
            cells.put("available", stats.available());
            cells.put("free", stats.free());
            rows.add(new TableRow(cells));
        }

        InstantRange prev = PeriodUtils.previousEqualPeriod(dateFrom, dateTo, zoneId);
        double prevAvg = averageClinicLoad(prev);

        List<Card> cards = List.of(
                card("avgLoad", "Средняя загрузка", round1(AnalyticsMath.mean(loads)), "%", prevAvg),
                card("highLoad", "Врачей > " + properties.getLoadHighThreshold() + "%", high, null, null),
                card("lowLoad", "Врачей < " + properties.getLoadLowThreshold() + "%", low, null, null),
                card("freeSlots", "Свободные слоты", freeSlots, null, null)
        );

        Map<Integer, Long> byHour = new LinkedHashMap<>();
        for (int h = 0; h < 24; h++) {
            byHour.put(h, 0L);
        }
        for (Appointment a : load(range)) {
            int hour = a.getSlot().getStartAt().atZone(zoneId).getHour();
            byHour.merge(hour, 1L, Long::sum);
        }

        return new AnalyticsPanel("doctor-load", cards,
                List.of(
                        new Series("byDoctor", "Загрузка по врачам", doctorPoints),
                        new Series("byHour", "Записи по часам",
                                byHour.entrySet().stream()
                                        .map(e -> point(String.format("%02d:00", e.getKey()), e.getValue()))
                                        .toList())
                ),
                rows,
                List.of("Загрузка = занятые / (доступные не BLOCKED) × 100",
                        "Занятый: активная запись или COMPLETED/NO_SHOW"));
    }

    @Transactional(readOnly = true)
    public AnalyticsPanel services(LocalDate dateFrom, LocalDate dateTo) {
        InstantRange range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        InstantRange prev = PeriodUtils.previousEqualPeriod(dateFrom, dateTo, zoneId);
        List<Appointment> current = load(range);
        List<Appointment> previous = load(prev);

        Map<Long, Long> byService = new HashMap<>();
        Map<Long, String> serviceNames = new HashMap<>();
        Map<String, Long> bySpecialty = new HashMap<>();
        Set<Long> patientsCurrent = new HashSet<>();
        Set<Long> patientsPrev = previous.stream().map(a -> a.getPatient().getId()).collect(Collectors.toSet());
        List<Double> durations = new ArrayList<>();

        for (Appointment a : current) {
            byService.merge(a.getService().getId(), 1L, Long::sum);
            serviceNames.put(a.getService().getId(), a.getService().getName());
            bySpecialty.merge(a.getDoctor().getSpecialty().getName(), 1L, Long::sum);
            patientsCurrent.add(a.getPatient().getId());
            if (a.getStartedAt() != null && a.getFinishedAt() != null) {
                durations.add(Duration.between(a.getStartedAt(), a.getFinishedAt()).toMinutes() / 1.0);
            }
        }

        long newPatients = patientsCurrent.stream().filter(id -> !patientsPrev.contains(id)).count();
        String topSpecialty = bySpecialty.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey).orElse("—");

        List<Card> cards = List.of(
                new Card("activeServices", "Услуг с приёмами", byService.size(), null, null),
                new Card("topSpecialty", "Топ-специальность", 0, topSpecialty, null),
                new Card("avgDuration", "Средняя факт. длительность",
                        durations.isEmpty() ? 0 : round1(AnalyticsMath.mean(durations)), "мин", null),
                new Card("newPatients", "Новые пациенты", newPatients, null, null)
        );

        Series topServices = new Series("topServices", "Топ услуг",
                byService.entrySet().stream()
                        .sorted(Map.Entry.<Long, Long>comparingByValue().reversed())
                        .limit(10)
                        .map(e -> point(serviceNames.get(e.getKey()), e.getValue()))
                        .toList());
        Series specialtySeries = new Series("bySpecialty", "По специальностям",
                bySpecialty.entrySet().stream()
                        .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                        .map(e -> point(e.getKey(), e.getValue())).toList());

        List<TableRow> serviceRows = new ArrayList<>();
        Map<Long, long[]> serviceStats = new HashMap<>();
        Map<Long, Instant> lastVisit = new HashMap<>();
        Map<Long, List<Double>> serviceDurations = new HashMap<>();
        for (Appointment a : current) {
            Long sid = a.getService().getId();
            long[] st = serviceStats.computeIfAbsent(sid, k -> new long[2]);
            st[0]++;
            if (a.getStatus() == AppointmentStatus.COMPLETED) {
                st[1]++;
            }
            Instant start = a.getSlot().getStartAt();
            lastVisit.merge(sid, start, (x, y) -> x.isAfter(y) ? x : y);
            if (a.getStartedAt() != null && a.getFinishedAt() != null) {
                serviceDurations.computeIfAbsent(sid, k -> new ArrayList<>())
                        .add(Duration.between(a.getStartedAt(), a.getFinishedAt()).toMinutes() / 1.0);
            }
        }
        for (Map.Entry<Long, long[]> e : serviceStats.entrySet()) {
            Long sid = e.getKey();
            Appointment sample = current.stream().filter(a -> a.getService().getId().equals(sid)).findFirst().orElse(null);
            if (sample == null) {
                continue;
            }
            Map<String, Object> cells = new LinkedHashMap<>();
            cells.put("service", sample.getService().getName());
            cells.put("specialty", sample.getDoctor().getSpecialty().getName());
            cells.put("appointments", e.getValue()[0]);
            cells.put("completed", e.getValue()[1]);
            cells.put("plannedMinutes", sample.getService().getDurationMinutes());
            List<Double> durs = serviceDurations.getOrDefault(sid, List.of());
            cells.put("avgActualMinutes", durs.isEmpty() ? null : round1(AnalyticsMath.mean(durs)));
            cells.put("lastVisit", lastVisit.get(sid) != null ? lastVisit.get(sid).toString() : null);
            serviceRows.add(new TableRow(cells));
        }

        return new AnalyticsPanel("services", cards, List.of(topServices, specialtySeries), serviceRows,
                List.of("Плановая длительность — из справочника; факт — started_at→finished_at"));
    }

    @Transactional(readOnly = true)
    public AnalyticsPanel cancellations(LocalDate dateFrom, LocalDate dateTo) {
        InstantRange range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        List<Appointment> current = load(range);
        Instant now = clock.instant();

        long total = current.size();
        long cancelled = current.stream().filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count();
        long noShow = current.stream().filter(a -> a.getStatus() == AppointmentStatus.NO_SHOW).count();
        long pastSlots = current.stream().filter(a -> !a.getSlot().getStartAt().isAfter(now)).count();

        long lateCancels = current.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CANCELLED && a.getCancelledAt() != null)
                .filter(a -> Duration.between(a.getCancelledAt(), a.getSlot().getStartAt()).toHours() < properties.getCancelHours())
                .count();

        // Lost slots: cancelled and no other appointment on same slot later — simplified: cancelled slots still FREE or not rebooked
        long lost = current.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CANCELLED)
                .filter(a -> a.getSlot().getStatus() == SlotStatus.FREE)
                .count();

        InstantRange prev = PeriodUtils.previousEqualPeriod(dateFrom, dateTo, zoneId);
        List<Appointment> previous = load(prev);
        double prevCancelRate = AnalyticsMath.safeRate(
                previous.stream().filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count(), previous.size());

        List<Card> cards = List.of(
                card("cancelRate", "Доля отмен", round1(AnalyticsMath.safeRate(cancelled, total)), "%", prevCancelRate),
                card("noShowRate", "Доля неявок", round1(AnalyticsMath.safeRate(noShow, pastSlots)), "%", null),
                card("lateCancels", "Поздние отмены (< " + properties.getCancelHours() + " ч)", lateCancels, null, null),
                card("lostSlots", "Потерянные слоты", lost, null, null)
        );

        Map<String, Long> byReason = new LinkedHashMap<>();
        for (Appointment a : current) {
            if (a.getStatus() != AppointmentStatus.CANCELLED) {
                continue;
            }
            String name = a.getCancellationReason() != null ? a.getCancellationReason().getName() : "Не указана";
            byReason.merge(name, 1L, Long::sum);
        }

        Map<String, Long> byWeekCancel = new LinkedHashMap<>();
        WeekFields wf = WeekFields.of(Locale.forLanguageTag("ru"));
        for (Appointment a : current) {
            if (a.getStatus() != AppointmentStatus.CANCELLED && a.getStatus() != AppointmentStatus.NO_SHOW) {
                continue;
            }
            LocalDate d = a.getSlot().getStartAt().atZone(zoneId).toLocalDate();
            String key = d.get(wf.weekBasedYear()) + "-W" + String.format("%02d", d.get(wf.weekOfWeekBasedYear()));
            byWeekCancel.merge(key + "|" + a.getStatus().name(), 1L, Long::sum);
        }
        Series weeklyLost = new Series("byWeek", "Отмены и неявки по неделям",
                byWeekCancel.entrySet().stream().map(e -> point(e.getKey(), e.getValue())).toList());

        Map<String, Long> cancelBySpecialty = new LinkedHashMap<>();
        for (Appointment a : current) {
            if (a.getStatus() == AppointmentStatus.CANCELLED || a.getStatus() == AppointmentStatus.NO_SHOW) {
                cancelBySpecialty.merge(a.getDoctor().getSpecialty().getName() + "|" + a.getStatus().name(), 1L, Long::sum);
            }
        }
        Series specialtyLost = new Series("bySpecialty", "Доля потерь по специальностям",
                cancelBySpecialty.entrySet().stream().map(e -> point(e.getKey(), e.getValue())).toList());

        List<TableRow> cancelRows = new ArrayList<>();
        for (Appointment a : current) {
            if (a.getStatus() != AppointmentStatus.CANCELLED && a.getStatus() != AppointmentStatus.NO_SHOW) {
                continue;
            }
            Map<String, Object> cells = new LinkedHashMap<>();
            cells.put("date", a.getSlot().getStartAt().atZone(zoneId).toLocalDate().toString());
            cells.put("doctor", a.getDoctor().fullName());
            cells.put("patient", a.getPatient().fullName());
            cells.put("status", a.getStatus().getDisplayName());
            String reason = a.getCancellationReason() != null ? a.getCancellationReason().getName() : "Не указана";
            cells.put("reason", reason);
            cells.put("initiator", a.getCancellationReason() != null
                    ? a.getCancellationReason().getInitiator().name() : "—");
            Long hoursBefore = null;
            if (a.getCancelledAt() != null) {
                hoursBefore = Duration.between(a.getCancelledAt(), a.getSlot().getStartAt()).toHours();
            }
            cells.put("hoursBefore", hoursBefore);
            cancelRows.add(new TableRow(cells));
        }

        return new AnalyticsPanel("cancellations", cards,
                List.of(new Series("byReason", "По причинам",
                        byReason.entrySet().stream()
                                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                                .map(e -> point(e.getKey(), e.getValue())).toList()),
                        weeklyLost, specialtyLost),
                cancelRows,
                List.of("Доля отмен = CANCELLED / записей всего (после исключения переносов)",
                        "Доля неявок = NO_SHOW / записи с start_at ≤ now",
                        "Нет причины → «Не указана»"));
    }

    @Transactional(readOnly = true)
    public AnalyticsPanel waitingTime(LocalDate dateFrom, LocalDate dateTo) {
        InstantRange range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        List<Appointment> current = load(range);

        List<Double> waits = new ArrayList<>();
        List<Double> delays = new ArrayList<>();
        Map<Integer, List<Double>> waitsByHour = new HashMap<>();
        Map<String, List<Double>> waitsByDoctor = new HashMap<>();

        for (Appointment a : current) {
            if (a.getCheckedInAt() == null || a.getStartedAt() == null) {
                continue;
            }
            double waitMin = Duration.between(a.getCheckedInAt(), a.getStartedAt()).toMillis() / 60000.0;
            waits.add(waitMin);
            delays.add(Duration.between(a.getSlot().getStartAt(), a.getStartedAt()).toMillis() / 60000.0);
            int hour = a.getSlot().getStartAt().atZone(zoneId).getHour();
            waitsByHour.computeIfAbsent(hour, h -> new ArrayList<>()).add(waitMin);
            waitsByDoctor.computeIfAbsent(a.getDoctor().fullName(), k -> new ArrayList<>()).add(waitMin);
        }

        long overThreshold = waits.stream().filter(w -> w > properties.getWaitThresholdMinutes()).count();

        List<Card> cards = List.of(
                new Card("meanWait", "Среднее ожидание",
                        waits.isEmpty() ? null : round1(AnalyticsMath.mean(waits)), "мин", null),
                new Card("medianWait", "Медиана ожидания",
                        waits.isEmpty() ? null : round1(AnalyticsMath.median(waits)), "мин", null),
                new Card("overThreshold", "Доля > " + properties.getWaitThresholdMinutes() + " мин",
                        round1(AnalyticsMath.safeRate(overThreshold, waits.size())), "%", null),
                new Card("meanDelay", "Средняя задержка начала",
                        delays.isEmpty() ? null : round1(AnalyticsMath.mean(delays)), "мин", null)
        );

        List<SeriesPoint> hourPoints = new ArrayList<>();
        for (int h = 0; h < 24; h++) {
            List<Double> vals = waitsByHour.getOrDefault(h, List.of());
            hourPoints.add(point(String.format("%02d:00", h), vals.isEmpty() ? 0 : round1(AnalyticsMath.mean(vals))));
        }

        Series byDoctor = new Series("byDoctor", "По врачам",
                waitsByDoctor.entrySet().stream()
                        .sorted(Comparator.comparing(e -> -AnalyticsMath.mean(e.getValue())))
                        .map(e -> new SeriesPoint(e.getKey(), round1(AnalyticsMath.mean(e.getValue())),
                                Map.of("observations", e.getValue().size())))
                        .toList());

        long[] buckets = new long[4];
        for (Double w : waits) {
            if (w <= 5) {
                buckets[0]++;
            } else if (w <= 15) {
                buckets[1]++;
            } else if (w <= 30) {
                buckets[2]++;
            } else {
                buckets[3]++;
            }
        }
        Series distribution = new Series("distribution", "Распределение ожидания", List.of(
                point("0–5 мин", buckets[0]),
                point("6–15 мин", buckets[1]),
                point("16–30 мин", buckets[2]),
                point("> 30 мин", buckets[3])
        ));

        List<TableRow> waitRows = new ArrayList<>();
        for (Map.Entry<String, List<Double>> e : waitsByDoctor.entrySet()) {
            Map<String, Object> cells = new LinkedHashMap<>();
            cells.put("doctor", e.getKey());
            cells.put("observations", e.getValue().size());
            cells.put("mean", round1(AnalyticsMath.mean(e.getValue())));
            cells.put("median", round1(AnalyticsMath.median(e.getValue())));
            cells.put("max", round1(e.getValue().stream().mapToDouble(Double::doubleValue).max().orElse(0)));
            waitRows.add(new TableRow(cells));
        }

        return new AnalyticsPanel("waiting-time", cards,
                List.of(new Series("byHour", "Среднее ожидание по часам", hourPoints), distribution, byDoctor),
                waitRows,
                List.of("Ожидание = started_at − checked_in_at; пустые отметки исключены",
                        "Деление на 0 → 0 / нет данных",
                        "Только приёмы с отметками прихода и начала"));
    }

    private List<Appointment> load(InstantRange range) {
        return appointmentRepository.findAnalyticsAppointments(range.from(), range.toExclusive());
    }

    private double averageClinicLoad(InstantRange range) {
        List<Doctor> doctors = doctorRepository.findByActiveTrue();
        if (doctors.isEmpty()) {
            return 0;
        }
        List<Double> loads = new ArrayList<>();
        for (Doctor d : doctors) {
            loads.add(doctorLoadStats(d.getId(), range).loadPercent());
        }
        return AnalyticsMath.mean(loads);
    }

    private LoadStats doctorLoadStats(Long doctorId, InstantRange range) {
        List<Slot> slots = slotRepository.findByDoctorIdAndStartAtBetweenOrderByStartAtAsc(
                doctorId, range.from(), range.toExclusive());
        long available = slots.stream().filter(s -> s.getStatus() != SlotStatus.BLOCKED).count();
        long free = slots.stream().filter(s -> s.getStatus() == SlotStatus.FREE).count();
        // Occupied: BOOKED status on slot OR has COMPLETED/NO_SHOW appointment — slot status BOOKED covers active+completed path if we keep BOOKED
        // Spec: occupied if active appointment OR COMPLETED/NO_SHOW
        List<Appointment> appts = appointmentRepository.findActiveForDoctorInRange(
                doctorId, range.from(), range.toExclusive(),
                EnumSet.of(AppointmentStatus.BOOKED, AppointmentStatus.CONFIRMED,
                        AppointmentStatus.CHECKED_IN, AppointmentStatus.IN_PROGRESS,
                        AppointmentStatus.COMPLETED, AppointmentStatus.NO_SHOW));
        // findActiveForDoctorInRange name is misleading for terminal - still works with status filter
        Set<Long> occupiedSlotIds = appts.stream().map(a -> a.getSlot().getId()).collect(Collectors.toSet());
        long occupied = occupiedSlotIds.size();
        double load = available == 0 ? 0 : (occupied * 100.0) / available;
        return new LoadStats(available, occupied, free, load);
    }

    private Card card(String key, String title, Number value, String unit, Number previous) {
        Comparison comparison = null;
        if (previous != null && value != null) {
            AnalyticsMath.PeriodComparison pc = AnalyticsMath.PeriodComparison.of(
                    value.doubleValue(), previous.doubleValue());
            comparison = new Comparison(pc.percentChange(), pc.absoluteDiff(), pc.hint());
        }
        return new Card(key, title, value, unit, comparison);
    }

    private SeriesPoint point(String label, Number value) {
        return new SeriesPoint(label, value, Map.of());
    }

    private double round1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    private record LoadStats(long available, long occupied, long free, double loadPercent) {}
}
