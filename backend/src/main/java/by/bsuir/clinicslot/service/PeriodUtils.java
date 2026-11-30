package by.bsuir.clinicslot.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

public final class PeriodUtils {

    private PeriodUtils() {}

    public record InstantRange(Instant from, Instant toExclusive) {}

    public static InstantRange toRange(LocalDate dateFrom, LocalDate dateTo, ZoneId zone) {
        Instant from = dateFrom.atStartOfDay(zone).toInstant();
        Instant to = dateTo.plusDays(1).atStartOfDay(zone).toInstant();
        return new InstantRange(from, to);
    }

    public static InstantRange previousEqualPeriod(LocalDate dateFrom, LocalDate dateTo, ZoneId zone) {
        long days = ChronoUnit.DAYS.between(dateFrom, dateTo) + 1;
        LocalDate prevTo = dateFrom.minusDays(1);
        LocalDate prevFrom = prevTo.minusDays(days - 1);
        return toRange(prevFrom, prevTo, zone);
    }
}
