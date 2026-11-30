package by.bsuir.clinicslot.dto;

import by.bsuir.clinicslot.domain.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class UserDtos {

    private UserDtos() {}

    public record UserDto(
            Long id,
            String username,
            Role role,
            boolean enabled,
            Long doctorId,
            Long patientId
    ) {}

    public record CreateUserRequest(
            @NotBlank @Size(min = 3, max = 64) String username,
            @NotBlank @Size(min = 8, max = 100) String temporaryPassword,
            @NotNull Role role,
            Long doctorId,
            Long patientId
    ) {}

    public record UpdateUserRequest(
            Role role,
            Boolean enabled,
            Long doctorId,
            Long patientId
    ) {}
}
