package by.bsuir.clinicslot.dto;

import by.bsuir.clinicslot.domain.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class AuthDtos {

    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank String username,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 64) String username,
            @NotBlank @Size(min = 8, max = 100) String password,
            @NotBlank @Size(max = 80) String lastName,
            @NotBlank @Size(max = 80) String firstName,
            @Size(max = 80) String middleName,
            LocalDate birthDate,
            @Size(max = 32) String phone
    ) {}

    public record UserMeDto(
            Long id,
            String username,
            Role role,
            Long doctorId,
            Long patientId,
            String displayName
    ) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {}

    public record CsrfResponse(String token, String headerName, String cookieName) {}
}
