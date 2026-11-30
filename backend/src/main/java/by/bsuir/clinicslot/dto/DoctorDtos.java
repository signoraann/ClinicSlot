package by.bsuir.clinicslot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class DoctorDtos {

    private DoctorDtos() {}

    public record DoctorDto(
            Long id,
            String lastName,
            String firstName,
            String middleName,
            Long specialtyId,
            String specialtyName,
            Long cabinetId,
            String cabinetNumber,
            boolean active
    ) {}

    public record DoctorRequest(
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Size(max = 80) String firstName,
            @Size(max = 80) String middleName,
            @NotNull Long specialtyId,
            Long cabinetId,
            Boolean active
    ) {}
}
