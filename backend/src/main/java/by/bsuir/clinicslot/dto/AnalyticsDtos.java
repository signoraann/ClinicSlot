package by.bsuir.clinicslot.dto;

import java.util.List;
import java.util.Map;

public final class AnalyticsDtos {

    private AnalyticsDtos() {}

    public record Card(String key, String title, Number value, String unit, Comparison comparison) {}

    public record Comparison(Double percentChange, Long absoluteDiff, String hint) {}

    public record SeriesPoint(String label, Number value, Map<String, Object> extras) {}

    public record Series(String key, String title, List<SeriesPoint> points) {}

    public record TableRow(Map<String, Object> cells) {}

    public record AnalyticsPanel(
            String panel,
            List<Card> cards,
            List<Series> series,
            List<TableRow> rows,
            List<String> calculationHints
    ) {}
}
