package by.bsuir.clinicslot.security;

import by.bsuir.clinicslot.common.BusinessException;
import by.bsuir.clinicslot.common.ErrorCodes;
import by.bsuir.clinicslot.domain.enums.Role;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static ClinicUserDetails currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof ClinicUserDetails details)) {
            throw new BusinessException(ErrorCodes.UNAUTHORIZED, "Требуется аутентификация", HttpStatus.UNAUTHORIZED);
        }
        return details;
    }

    public static ClinicUserDetails currentUserOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof ClinicUserDetails details) {
            return details;
        }
        return null;
    }

    public static boolean hasRole(Role role) {
        ClinicUserDetails user = currentUserOrNull();
        return user != null && user.getRole() == role;
    }

    public static boolean hasAnyRole(Role... roles) {
        ClinicUserDetails user = currentUserOrNull();
        if (user == null) {
            return false;
        }
        for (Role role : roles) {
            if (user.getRole() == role) {
                return true;
            }
        }
        return false;
    }
}
