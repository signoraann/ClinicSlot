package by.bsuir.clinicslot.web;

import by.bsuir.clinicslot.domain.enums.AppointmentStatus;
import by.bsuir.clinicslot.dto.AppointmentDtos.AppointmentDto;
import by.bsuir.clinicslot.dto.AppointmentDtos.CancelAppointmentRequest;
import by.bsuir.clinicslot.dto.AppointmentDtos.CreateAppointmentRequest;
import by.bsuir.clinicslot.dto.AppointmentDtos.RescheduleAppointmentRequest;
import by.bsuir.clinicslot.service.AppointmentService;
import jakarta.validation.Valid;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public Page<AppointmentDto> search(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            Pageable pageable) {
        return appointmentService.search(patientId, doctorId, status, from, to, pageable);
    }

    @GetMapping("/{id}")
    public AppointmentDto get(@PathVariable Long id) {
        return appointmentService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentDto create(@Valid @RequestBody CreateAppointmentRequest request) {
        return appointmentService.create(request);
    }

    @PostMapping("/{id}/confirm")
    public AppointmentDto confirm(@PathVariable Long id) {
        return appointmentService.confirm(id);
    }

    @PostMapping("/{id}/cancel")
    public AppointmentDto cancel(@PathVariable Long id, @Valid @RequestBody CancelAppointmentRequest request) {
        return appointmentService.cancel(id, request);
    }

    @PostMapping("/{id}/reschedule")
    public AppointmentDto reschedule(@PathVariable Long id, @Valid @RequestBody RescheduleAppointmentRequest request) {
        return appointmentService.reschedule(id, request);
    }

    @PostMapping("/{id}/check-in")
    public AppointmentDto checkIn(@PathVariable Long id) {
        return appointmentService.checkIn(id);
    }

    @PostMapping("/{id}/start")
    public AppointmentDto start(@PathVariable Long id) {
        return appointmentService.start(id);
    }

    @PostMapping("/{id}/complete")
    public AppointmentDto complete(@PathVariable Long id) {
        return appointmentService.complete(id);
    }

    @PostMapping("/{id}/no-show")
    public AppointmentDto noShow(@PathVariable Long id) {
        return appointmentService.markNoShow(id);
    }
}
