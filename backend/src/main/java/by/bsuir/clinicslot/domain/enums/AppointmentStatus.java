package by.bsuir.clinicslot.domain.enums;

import java.util.EnumSet;
import java.util.Set;

public enum AppointmentStatus {
    BOOKED("Записан"),
    CONFIRMED("Подтверждён"),
    CHECKED_IN("Пациент прибыл"),
    IN_PROGRESS("Приём идёт"),
    COMPLETED("Завершён"),
    CANCELLED("Отменён"),
    NO_SHOW("Неявка");

    private final String displayName;

    AppointmentStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public boolean canTransitionTo(AppointmentStatus next) {
        if (next == null) {
            return false;
        }
        return allowedTransitions().contains(next);
    }

    public Set<AppointmentStatus> allowedTransitions() {
        return switch (this) {
            case BOOKED -> EnumSet.of(CONFIRMED, CANCELLED, CHECKED_IN, NO_SHOW);
            case CONFIRMED -> EnumSet.of(CHECKED_IN, CANCELLED, NO_SHOW);
            case CHECKED_IN -> EnumSet.of(IN_PROGRESS, CANCELLED);
            case IN_PROGRESS -> EnumSet.of(COMPLETED);
            case COMPLETED, CANCELLED, NO_SHOW -> EnumSet.noneOf(AppointmentStatus.class);
        };
    }

    public boolean isActive() {
        return this == BOOKED || this == CONFIRMED || this == CHECKED_IN || this == IN_PROGRESS;
    }

    public boolean isTerminal() {
        return this == COMPLETED || this == CANCELLED || this == NO_SHOW;
    }
}
