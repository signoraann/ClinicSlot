package by.bsuir.clinicslot.web;

import by.bsuir.clinicslot.dto.AuthDtos.ChangePasswordRequest;
import by.bsuir.clinicslot.dto.AuthDtos.CsrfResponse;
import by.bsuir.clinicslot.dto.AuthDtos.RegisterRequest;
import by.bsuir.clinicslot.dto.AuthDtos.UserMeDto;
import by.bsuir.clinicslot.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserMeDto register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @GetMapping("/me")
    public UserMeDto me() {
        return authService.me();
    }

    @PostMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(request);
    }

    @GetMapping("/csrf")
    public CsrfResponse csrf(HttpServletRequest request) {
        CsrfToken token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
        if (token == null) {
            token = (CsrfToken) request.getAttribute("_csrf");
        }
        if (token == null) {
            return new CsrfResponse(null, "X-XSRF-TOKEN", "XSRF-TOKEN");
        }
        return new CsrfResponse(token.getToken(), token.getHeaderName(), token.getParameterName());
    }
}
