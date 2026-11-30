package by.bsuir.clinicslot.analytics;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.List;
import org.junit.jupiter.api.Test;

class AnalyticsMathTest {

    @Test
    void meanAndMedianKnownSet() {
        List<Double> values = List.of(5.0, 10.0, 15.0, 20.0, 25.0, 30.0);
        assertEquals(17.5, AnalyticsMath.mean(values), 0.001);
        assertEquals(17.5, AnalyticsMath.median(values), 0.001);
    }

    @Test
    void emptyPeriodSafe() {
        assertEquals(0.0, AnalyticsMath.mean(List.of()));
        assertEquals(0.0, AnalyticsMath.median(List.of()));
        assertNull(AnalyticsMath.meanOrNull(List.of()));
        assertNull(AnalyticsMath.medianOrNull(List.of()));
        assertEquals(0.0, AnalyticsMath.safeRate(5, 0));
    }

    @Test
    void safeRate() {
        assertEquals(60.0, AnalyticsMath.safeRate(6, 10), 0.001);
        assertEquals(0.0, AnalyticsMath.safeRate(0, 0), 0.001);
    }

    @Test
    void previousZeroHint() {
        var cmp = AnalyticsMath.PeriodComparison.of(10, 0);
        assertNull(cmp.percentChange());
        assertEquals("Нет базы для сравнения", cmp.hint());
    }
}
