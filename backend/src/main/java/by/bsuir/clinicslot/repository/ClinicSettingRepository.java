package by.bsuir.clinicslot.repository;

import by.bsuir.clinicslot.domain.ClinicSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClinicSettingRepository extends JpaRepository<ClinicSetting, String> {
}
