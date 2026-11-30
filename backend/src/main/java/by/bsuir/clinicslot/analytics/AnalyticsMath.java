package by.bsuir.clinicslot.analytics;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class AnalyticsMath {

    private AnalyticsMath() {}

    public static double safeRate(long numerator, long denominator) {
        if (denominator <= 0) {
            return 0.0;
        }
        return (numerator * 100.0) / denominator;
    }

    public static double mean(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return 0.0;
        }
        double sum = 0;
        for (Double v : values) {
            sum += v;
        }
        return sum / values.size();
    }

    public static double median(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return 0.0;
        }
        List<Double> sorted = new ArrayList<>(values);
        Collections.sort(sorted);
        int n = sorted.size();
        if (n % 2 == 1) {
            return sorted.get(n / 2);
        }
        return (sorted.get(n / 2 - 1) + sorted.get(n / 2)) / 2.0;
    }

    public static Double meanOrNull(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        return mean(values);
    }

    public static Double medianOrNull(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        return median(values);
    }

    public record PeriodComparison(Double percentChange, long absoluteDiff, String hint) {
        public static PeriodComparison of(double current, double previous) {
            long abs = Math.round(current - previous);
            if (previous == 0.0) {
                return new PeriodComparison(null, abs, "Нет базы для сравнения");
            }
            double pct = ((current - previous) / previous) * 100.0;
            return new PeriodComparison(pct, abs, null);
        }
    }
}
