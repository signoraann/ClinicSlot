package by.bsuir.clinicslot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class PatientDtos {

    private PatientDtos() {}

    public record PatientDto(
            Long id,
            String lastName,
            String firstName,
            String middleName,
            LocalDate birthDate,
            String phone,
            boolean active
    ) {}

    public record PatientRequest(
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Size(max = 80) String firstName,
            @Size(max = 80) String middleName,
            LocalDate birthDate,
            @Size(max = 32) String phone
    ) {}
}
