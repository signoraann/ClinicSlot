package by.bsuir.clinicslot.report;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface ReportStrategy {

    ReportType type();

    ReportResult build(LocalDate dateFrom, LocalDate dateTo);

    record ReportResult(List<String> headers, List<Map<String, Object>> rows) {}
}
