package by.bsuir.clinicslot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import by.bsuir.clinicslot.analytics.AnalyticsMath;
import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * Pure logic tests mirroring analytics formulas (D002, wait exclusion, load).
 */
class AnalyticsCountingTest {

    record FakeAppt(AppointmentStatus status, boolean rescheduleParent, Double waitMinutes) {}

    @Test
    void loadSixtyPercentScenario() {
        long available = 10; // non-blocked
        long occupied = 6;
        assertEquals(60.0, AnalyticsMath.safeRate(occupied, available), 0.001);
    }

    @Test
    void cancelNotCountedAsCompleted() {
        List<FakeAppt> appts = List.of(
                new FakeAppt(AppointmentStatus.COMPLETED, false, null),
                new FakeAppt(AppointmentStatus.CANCELLED, false, null),
                new FakeAppt(AppointmentStatus.NO_SHOW, false, null)
        );
        long completed = appts.stream().filter(a -> a.status() == AppointmentStatus.COMPLETED).count();
        long cancelled = appts.stream().filter(a -> a.status() == AppointmentStatus.CANCELLED).count();
        assertEquals(1, completed);
        assertEquals(1, cancelled);
        assertTrue(completed != cancelled || cancelled == 1);
    }

    @Test
    void rescheduleNotDoubleCounted() {
        // total = all minus CANCELLED that have a child reschedule
        List<FakeAppt> appts = List.of(
                new FakeAppt(AppointmentStatus.CANCELLED, true, null), // excluded
                new FakeAppt(AppointmentStatus.COMPLETED, false, null), // the new one
                new FakeAppt(AppointmentStatus.CANCELLED, false, null) // real cancel
        );
        long total = appts.stream().filter(a -> !(a.status() == AppointmentStatus.CANCELLED && a.rescheduleParent())).count();
        assertEquals(2, total);
    }

    @Test
    void waitingWithoutTimestampsExcluded() {
        List<FakeAppt> appts = List.of(
                new FakeAppt(AppointmentStatus.COMPLETED, false, 10.0),
                new FakeAppt(AppointmentStatus.COMPLETED, false, null),
                new FakeAppt(AppointmentStatus.COMPLETED, false, 20.0)
        );
        List<Double> waits = new ArrayList<>();
        for (FakeAppt a : appts) {
            if (a.waitMinutes() != null) {
                waits.add(a.waitMinutes());
            }
        }
        assertEquals(2, waits.size());
        assertEquals(15.0, AnalyticsMath.mean(waits), 0.001);
    }

    @Test
    void noShowVsCancel() {
        List<FakeAppt> appts = List.of(
                new FakeAppt(AppointmentStatus.NO_SHOW, false, null),
                new FakeAppt(AppointmentStatus.CANCELLED, false, null),
                new FakeAppt(AppointmentStatus.COMPLETED, false, null)
        );
        long noShow = appts.stream().filter(a -> a.status() == AppointmentStatus.NO_SHOW).count();
        long cancel = appts.stream().filter(a -> a.status() == AppointmentStatus.CANCELLED).count();
        assertEquals(1, noShow);
        assertEquals(1, cancel);
        assertEquals(33.333, AnalyticsMath.safeRate(noShow, 3), 0.01);
    }
}
