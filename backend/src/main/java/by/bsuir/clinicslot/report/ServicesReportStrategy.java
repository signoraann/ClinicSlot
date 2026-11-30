package by.bsuir.clinicslot.report;

import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.service.PeriodUtils;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ServicesReportStrategy implements ReportStrategy {

    private final AppointmentRepository appointmentRepository;
    private final ZoneId zoneId;

    public ServicesReportStrategy(AppointmentRepository appointmentRepository, ZoneId zoneId) {
        this.appointmentRepository = appointmentRepository;
        this.zoneId = zoneId;
    }

    @Override
    public ReportType type() {
        return ReportType.SERVICES;
    }

    @Override
    public ReportResult build(LocalDate dateFrom, LocalDate dateTo) {
        var range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        List<Appointment> list = appointmentRepository.findAnalyticsAppointments(range.from(), range.toExclusive());
        Map<String, long[]> agg = new LinkedHashMap<>();
        Map<String, String> specialtyByService = new HashMap<>();
        for (Appointment a : list) {
            String key = a.getService().getName();
            specialtyByService.put(key, a.getDoctor().getSpecialty().getName());
            long[] counts = agg.computeIfAbsent(key, k -> new long[2]);
            counts[0]++;
            if (a.getStatus().name().equals("COMPLETED")) {
                counts[1]++;
            }
        }
        List<String> headers = List.of("service", "specialty", "appointments", "completed");
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Map.Entry<String, long[]> e : agg.entrySet()) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("service", e.getKey());
            row.put("specialty", specialtyByService.get(e.getKey()));
            row.put("appointments", e.getValue()[0]);
            row.put("completed", e.getValue()[1]);
            rows.add(row);
        }
        return new ReportResult(headers, rows);
    }
}
