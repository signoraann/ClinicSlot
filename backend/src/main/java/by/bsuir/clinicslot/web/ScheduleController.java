package by.bsuir.clinicslot.web;

import by.bsuir.clinicslot.dto.ScheduleDtos.*;
import by.bsuir.clinicslot.service.ScheduleService;
import by.bsuir.clinicslot.service.SlotGenerationService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api/v1/schedule")
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final SlotGenerationService slotGenerationService;

    public ScheduleController(ScheduleService scheduleService, SlotGenerationService slotGenerationService) {
        this.scheduleService = scheduleService;
        this.slotGenerationService = slotGenerationService;
    }

    @GetMapping("/rules")
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public List<ScheduleRuleDto> rules(@RequestParam Long doctorId) {
        return scheduleService.listRules(doctorId);
    }

    @PostMapping("/rules")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public ScheduleRuleDto createRule(@Valid @RequestBody ScheduleRuleRequest request) {
        return scheduleService.createRule(request);
    }

    @PutMapping("/rules/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public ScheduleRuleDto updateRule(@PathVariable Long id, @Valid @RequestBody ScheduleRuleRequest request) {
        return scheduleService.updateRule(id, request);
    }

    @DeleteMapping("/rules/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public void deleteRule(@PathVariable Long id) {
        scheduleService.deleteRule(id);
    }

    @GetMapping("/exceptions")
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public List<ScheduleExceptionDto> exceptions(@RequestParam Long doctorId) {
        return scheduleService.listExceptions(doctorId);
    }

    @PostMapping("/exceptions")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public ScheduleExceptionDto createException(@Valid @RequestBody ScheduleExceptionRequest request) {
        return scheduleService.createException(request);
    }

    @DeleteMapping("/exceptions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public void deleteException(@PathVariable Long id) {
        scheduleService.deleteException(id);
    }

    @GetMapping("/slots")
    @PreAuthorize("isAuthenticated()")
    public List<SlotDto> slots(@RequestParam Long doctorId,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return scheduleService.listSlots(doctorId, from, to);
    }

    @PostMapping("/slots/generate")
    @PreAuthorize("hasAnyRole('ADMIN','REGISTRAR')")
    public Map<String, Integer> generate(@Valid @RequestBody GenerateSlotsRequest request) {
        int created = slotGenerationService.generateForDoctor(request.doctorId(), request.from(), request.to());
        return Map.of("created", created);
    }
}
