package by.bsuir.clinicslot.dto;

import by.bsuir.clinicslot.domain.enums.CancellationInitiator;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class ReferenceDtos {

    private ReferenceDtos() {}

    public record SpecialtyDto(Long id, String name, boolean active) {}

    public record SpecialtyRequest(@NotBlank @Size(max = 120) String name) {}

    public record CabinetDto(Long id, String number, Integer floor, boolean active) {}

    public record CabinetRequest(
            @NotBlank @Size(max = 32) String number,
            Integer floor
    ) {}

    public record ServiceDto(
            Long id,
            String name,
            Long specialtyId,
            String specialtyName,
            int durationMinutes,
            boolean active
    ) {}

    public record ServiceRequest(
            @NotBlank @Size(max = 160) String name,
            @NotNull Long specialtyId,
            @Min(1) int durationMinutes
    ) {}

    public record CancellationReasonDto(
            Long id,
            String name,
            CancellationInitiator initiator,
            boolean active
    ) {}

    public record CancellationReasonRequest(
            @NotBlank @Size(max = 160) String name,
            @NotNull CancellationInitiator initiator
    ) {}
}
