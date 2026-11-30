package by.bsuir.clinicslot.common;

import java.time.Instant;
import java.util.List;

public record ApiError(
        String code,
        String message,
        List<FieldError> fieldErrors,
        Instant timestamp,
        String path
) {
    public record FieldError(String field, String message) {}

    public static ApiError of(String code, String message, String path) {
        return new ApiError(code, message, List.of(), Instant.now(), path);
    }

    public static ApiError of(String code, String message, List<FieldError> fieldErrors, String path) {
        return new ApiError(code, message, fieldErrors == null ? List.of() : fieldErrors, Instant.now(), path);
    }
}
