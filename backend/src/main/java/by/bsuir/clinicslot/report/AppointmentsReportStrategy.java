package by.bsuir.clinicslot.report;

import by.bsuir.clinicslot.domain.Appointment;
import by.bsuir.clinicslot.repository.AppointmentRepository;
import by.bsuir.clinicslot.service.PeriodUtils;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class AppointmentsReportStrategy implements ReportStrategy {

    private final AppointmentRepository appointmentRepository;
    private final ZoneId zoneId;

    public AppointmentsReportStrategy(AppointmentRepository appointmentRepository, ZoneId zoneId) {
        this.appointmentRepository = appointmentRepository;
        this.zoneId = zoneId;
    }

    @Override
    public ReportType type() {
        return ReportType.APPOINTMENTS;
    }

    @Override
    public ReportResult build(LocalDate dateFrom, LocalDate dateTo) {
        var range = PeriodUtils.toRange(dateFrom, dateTo, zoneId);
        List<Appointment> list = appointmentRepository.findAnalyticsAppointments(range.from(), range.toExclusive());
        List<String> headers = List.of(
                "id", "patient", "doctor", "service", "status", "startAt", "channel", "createdAt");
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Appointment a : list) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("patient", a.getPatient().fullName());
            row.put("doctor", a.getDoctor().fullName());
            row.put("service", a.getService().getName());
            row.put("status", a.getStatus().getDisplayName());
            row.put("startAt", a.getSlot().getStartAt().toString());
            row.put("channel", a.getCreatedChannel().name());
            row.put("createdAt", a.getCreatedAt().toString());
            rows.add(row);
        }
        return new ReportResult(headers, rows);
    }
}
