package by.bsuir.clinicslot.common;

public final class ErrorCodes {

    public static final String SLOT_ALREADY_BOOKED = "SLOT_ALREADY_BOOKED";
    public static final String INVALID_STATUS_TRANSITION = "INVALID_STATUS_TRANSITION";
    public static final String FORBIDDEN = "FORBIDDEN";
    public static final String NOT_FOUND = "NOT_FOUND";
    public static final String VALIDATION_ERROR = "VALIDATION_ERROR";
    public static final String CONFLICT = "CONFLICT";
    public static final String OVERLAPPING_APPOINTMENT = "OVERLAPPING_APPOINTMENT";
    public static final String CANCEL_TOO_LATE = "CANCEL_TOO_LATE";
    public static final String MAX_APPOINTMENTS = "MAX_APPOINTMENTS";
    public static final String SLOT_NOT_FREE = "SLOT_NOT_FREE";
    public static final String PAST_SLOT = "PAST_SLOT";
    public static final String SPECIALTY_MISMATCH = "SPECIALTY_MISMATCH";
    public static final String DOCTOR_INACTIVE = "DOCTOR_INACTIVE";
    public static final String CHECKIN_TOO_EARLY = "CHECKIN_TOO_EARLY";
    public static final String CHECKIN_WRONG_DAY = "CHECKIN_WRONG_DAY";
    public static final String NOSHOW_TOO_EARLY = "NOSHOW_TOO_EARLY";
    public static final String BAD_CREDENTIALS = "BAD_CREDENTIALS";
    public static final String USER_DISABLED = "USER_DISABLED";
    public static final String CANCEL_APPOINTMENTS_REQUIRED = "CANCEL_APPOINTMENTS_REQUIRED";
    public static final String UNAUTHORIZED = "UNAUTHORIZED";

    private ErrorCodes() {}
}
