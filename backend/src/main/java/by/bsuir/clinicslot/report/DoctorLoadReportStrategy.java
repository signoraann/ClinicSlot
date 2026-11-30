package by.bsuir.clinicslot.report;

import by.bsuir.clinicslot.dto.AnalyticsDtos.AnalyticsPanel;
import by.bsuir.clinicslot.dto.AnalyticsDtos.TableRow;
import by.bsuir.clinicslot.service.AnalyticsService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class DoctorLoadReportStrategy implements ReportStrategy {

    private final AnalyticsService analyticsService;

    public DoctorLoadReportStrategy(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @Override
    public ReportType type() {
        return ReportType.DOCTOR_LOAD;
    }

    @Override
    public ReportResult build(LocalDate dateFrom, LocalDate dateTo) {
        AnalyticsPanel panel = analyticsService.doctorLoad(dateFrom, dateTo);
        List<String> headers = List.of("doctorId", "doctor", "load", "occupied", "available", "free");
        List<Map<String, Object>> rows = new ArrayList<>();
        for (TableRow row : panel.rows()) {
            rows.add(row.cells());
        }
        return new ReportResult(headers, rows);
    }
}
