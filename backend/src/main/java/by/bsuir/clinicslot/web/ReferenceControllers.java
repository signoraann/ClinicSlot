package by.bsuir.clinicslot.web;

import by.bsuir.clinicslot.dto.ReferenceDtos.*;
import by.bsuir.clinicslot.service.ReferenceService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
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

public final class ReferenceControllers {

    private ReferenceControllers() {}

    @RestController
    @RequestMapping("/api/v1/references/specialties")
    public static class SpecialtyController {
        private final ReferenceService referenceService;

        public SpecialtyController(ReferenceService referenceService) {
            this.referenceService = referenceService;
        }

        @GetMapping
        public List<SpecialtyDto> list(@RequestParam(defaultValue = "true") boolean activeOnly) {
            return referenceService.listSpecialties(activeOnly);
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public SpecialtyDto create(@Valid @RequestBody SpecialtyRequest request) {
            return referenceService.createSpecialty(request);
        }

        @PutMapping("/{id}")
        public SpecialtyDto update(@PathVariable Long id, @Valid @RequestBody SpecialtyRequest request) {
            return referenceService.updateSpecialty(id, request);
        }

        @DeleteMapping("/{id}")
        public SpecialtyDto deactivate(@PathVariable Long id) {
            return referenceService.deactivateSpecialty(id);
        }
    }

    @RestController
    @RequestMapping("/api/v1/references/cabinets")
    public static class CabinetController {
        private final ReferenceService referenceService;

        public CabinetController(ReferenceService referenceService) {
            this.referenceService = referenceService;
        }

        @GetMapping
        public List<CabinetDto> list(@RequestParam(defaultValue = "true") boolean activeOnly) {
            return referenceService.listCabinets(activeOnly);
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public CabinetDto create(@Valid @RequestBody CabinetRequest request) {
            return referenceService.createCabinet(request);
        }

        @PutMapping("/{id}")
        public CabinetDto update(@PathVariable Long id, @Valid @RequestBody CabinetRequest request) {
            return referenceService.updateCabinet(id, request);
        }

        @DeleteMapping("/{id}")
        public CabinetDto deactivate(@PathVariable Long id) {
            return referenceService.deactivateCabinet(id);
        }
    }

    @RestController
    @RequestMapping("/api/v1/references/services")
    public static class ServiceController {
        private final ReferenceService referenceService;

        public ServiceController(ReferenceService referenceService) {
            this.referenceService = referenceService;
        }

        @GetMapping
        public List<ServiceDto> list(@RequestParam(defaultValue = "true") boolean activeOnly,
                                     @RequestParam(required = false) Long specialtyId) {
            return referenceService.listServices(activeOnly, specialtyId);
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public ServiceDto create(@Valid @RequestBody ServiceRequest request) {
            return referenceService.createService(request);
        }

        @PutMapping("/{id}")
        public ServiceDto update(@PathVariable Long id, @Valid @RequestBody ServiceRequest request) {
            return referenceService.updateService(id, request);
        }

        @DeleteMapping("/{id}")
        public ServiceDto deactivate(@PathVariable Long id) {
            return referenceService.deactivateService(id);
        }
    }

    @RestController
    @RequestMapping("/api/v1/references/cancellation-reasons")
    public static class CancellationReasonController {
        private final ReferenceService referenceService;

        public CancellationReasonController(ReferenceService referenceService) {
            this.referenceService = referenceService;
        }

        @GetMapping
        public List<CancellationReasonDto> list(@RequestParam(defaultValue = "true") boolean activeOnly) {
            return referenceService.listCancellationReasons(activeOnly);
        }

        @PostMapping
        @ResponseStatus(HttpStatus.CREATED)
        public CancellationReasonDto create(@Valid @RequestBody CancellationReasonRequest request) {
            return referenceService.createCancellationReason(request);
        }

        @PutMapping("/{id}")
        public CancellationReasonDto update(@PathVariable Long id,
                                            @Valid @RequestBody CancellationReasonRequest request) {
            return referenceService.updateCancellationReason(id, request);
        }

        @DeleteMapping("/{id}")
        public CancellationReasonDto deactivate(@PathVariable Long id) {
            return referenceService.deactivateCancellationReason(id);
        }
    }
}
