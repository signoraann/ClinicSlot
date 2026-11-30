package by.bsuir.clinicslot.domain;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import org.junit.jupiter.api.Test;

class AppointmentStatusTest {

    @Test
    void bookedTransitions() {
        assertTrue(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.CONFIRMED));
        assertTrue(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.CANCELLED));
        assertTrue(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.CHECKED_IN));
        assertTrue(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.NO_SHOW));
        assertFalse(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.COMPLETED));
        assertFalse(AppointmentStatus.BOOKED.canTransitionTo(AppointmentStatus.IN_PROGRESS));
    }

    @Test
    void confirmedTransitions() {
        assertTrue(AppointmentStatus.CONFIRMED.canTransitionTo(AppointmentStatus.CHECKED_IN));
        assertTrue(AppointmentStatus.CONFIRMED.canTransitionTo(AppointmentStatus.CANCELLED));
        assertTrue(AppointmentStatus.CONFIRMED.canTransitionTo(AppointmentStatus.NO_SHOW));
        assertFalse(AppointmentStatus.CONFIRMED.canTransitionTo(AppointmentStatus.BOOKED));
        assertFalse(AppointmentStatus.CONFIRMED.canTransitionTo(AppointmentStatus.COMPLETED));
    }

    @Test
    void checkedInAndInProgress() {
        assertTrue(AppointmentStatus.CHECKED_IN.canTransitionTo(AppointmentStatus.IN_PROGRESS));
        assertTrue(AppointmentStatus.CHECKED_IN.canTransitionTo(AppointmentStatus.CANCELLED));
        assertFalse(AppointmentStatus.CHECKED_IN.canTransitionTo(AppointmentStatus.NO_SHOW));
        assertTrue(AppointmentStatus.IN_PROGRESS.canTransitionTo(AppointmentStatus.COMPLETED));
        assertFalse(AppointmentStatus.IN_PROGRESS.canTransitionTo(AppointmentStatus.CANCELLED));
    }

    @Test
    void terminalHaveNoTransitions() {
        for (AppointmentStatus s : new AppointmentStatus[]{
                AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW}) {
            for (AppointmentStatus next : AppointmentStatus.values()) {
                assertFalse(s.canTransitionTo(next));
            }
        }
    }
}
