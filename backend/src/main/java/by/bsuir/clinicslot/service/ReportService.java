package by.bsuir.clinicslot.service;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.report.CsvExportUtil;
import by.bsuir.clinicslot.report.ReportStrategy;
import by.bsuir.clinicslot.report.ReportStrategy.ReportResult;
import by.bsuir.clinicslot.report.ReportType;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class ReportService {

    private final Map<ReportType, ReportStrategy> strategies;

    public ReportService(List<ReportStrategy> strategyList) {
        this.strategies = new EnumMap<>(ReportType.class);
        for (ReportStrategy s : strategyList) {
            strategies.put(s.type(), s);
        }
    }

    public ReportResult json(ReportType type, LocalDate dateFrom, LocalDate dateTo) {
        return strategy(type).build(dateFrom, dateTo);
    }

    public byte[] exportCsv(ReportType type, LocalDate dateFrom, LocalDate dateTo) {
        ReportResult result = strategy(type).build(dateFrom, dateTo);
        return CsvExportUtil.toCsvBytes(result.headers(), result.rows());
    }

    private ReportStrategy strategy(ReportType type) {
        ReportStrategy s = strategies.get(type);
        if (s == null) {
            throw BusinessException.notFound("Тип отчёта не найден: " + type);
        }
        return s;
    }
}
