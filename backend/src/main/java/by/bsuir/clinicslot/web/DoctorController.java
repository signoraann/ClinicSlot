package by.bsuir.clinicslot.web;

import by.bsuir.clinicslot.dto.DoctorDtos.DoctorDto;
import by.bsuir.clinicslot.dto.DoctorDtos.DoctorRequest;
import by.bsuir.clinicslot.service.DoctorService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/doctors")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping("/catalog")
    public List<DoctorDto> catalog(@RequestParam(required = false) Long specialtyId) {
        return doctorService.list(specialtyId, true);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR','DOCTOR')")
    public List<DoctorDto> list(@RequestParam(required = false) Long specialtyId,
                                @RequestParam(defaultValue = "false") boolean activeOnly) {
        return doctorService.list(specialtyId, activeOnly);
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public DoctorDto get(@PathVariable Long id) {
        return doctorService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public DoctorDto create(@Valid @RequestBody DoctorRequest request) {
        return doctorService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public DoctorDto update(@PathVariable Long id, @Valid @RequestBody DoctorRequest request) {
        return doctorService.update(id, request);
    }
}
