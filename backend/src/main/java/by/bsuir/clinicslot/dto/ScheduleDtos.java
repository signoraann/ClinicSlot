package by.bsuir.clinicslot.dto;

import by.bsuir.clinicslot.domain.enums.ScheduleExceptionType;
import by.bsuir.clinicslot.domain.enums.SlotStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public final class ScheduleDtos {

    private ScheduleDtos() {}

    public record ScheduleRuleDto(
            Long id,
            Long doctorId,
            short weekday,
            LocalTime startTime,
            LocalTime endTime,
            int slotMinutes,
            LocalDate validFrom,
            LocalDate validTo
    ) {}

    public record ScheduleRuleRequest(
            @NotNull Long doctorId,
            @Min(1) @Max(7) short weekday,
            @NotNull LocalTime startTime,
            @NotNull LocalTime endTime,
            @Min(1) int slotMinutes,
            @NotNull LocalDate validFrom,
            LocalDate validTo
    ) {}

    public record ScheduleExceptionDto(
            Long id,
            Long doctorId,
            LocalDate date,
            ScheduleExceptionType type,
            LocalTime startTime,
            LocalTime endTime,
            String reason
    ) {}

    public record ScheduleExceptionRequest(
            @NotNull Long doctorId,
            @NotNull LocalDate date,
            @NotNull ScheduleExceptionType type,
            LocalTime startTime,
            LocalTime endTime,
            String reason,
            Boolean cancelAppointments,
            Long cancellationReasonId
    ) {}

    public record SlotDto(
            Long id,
            Long doctorId,
            Instant startAt,
            Instant endAt,
            SlotStatus status
    ) {}

    public record GenerateSlotsRequest(
            @NotNull Long doctorId,
            LocalDate from,
            LocalDate to
    ) {}
}
