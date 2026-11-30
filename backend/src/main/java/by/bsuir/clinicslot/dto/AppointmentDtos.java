package by.bsuir.clinicslot.dto;

import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.domain.enums.CreatedChannel;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class AppointmentDtos {

    private AppointmentDtos() {}

    public record AppointmentDto(
            Long id,
            Long patientId,
            String patientName,
            Long doctorId,
            String doctorName,
            Long slotId,
            Instant startAt,
            Instant endAt,
            Long serviceId,
            String serviceName,
            AppointmentStatus status,
            String statusDisplayName,
            String reason,
            CreatedChannel createdChannel,
            Instant checkedInAt,
            Instant startedAt,
            Instant finishedAt,
            Instant cancelledAt,
            Long cancellationReasonId,
            String cancellationReasonName,
            Long rescheduledFromId,
            Long version
    ) {}

    public record CreateAppointmentRequest(
            @NotNull Long slotId,
            @NotNull Long serviceId,
            Long patientId,
            @Size(max = 500) String reason
    ) {}

    public record CancelAppointmentRequest(
            @NotNull Long cancellationReasonId,
            @Size(max = 500) String comment
    ) {}

    public record RescheduleAppointmentRequest(
            @NotNull Long newSlotId,
            Long newServiceId,
            @NotNull Long cancellationReasonId,
            @Size(max = 500) String comment
    ) {}
}
