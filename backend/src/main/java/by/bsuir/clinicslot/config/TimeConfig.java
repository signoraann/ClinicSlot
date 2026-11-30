package by.bsuir.clinicslot.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TimeConfig {

    @Bean
    public ZoneId clinicZoneId(ClinicSlotProperties properties) {
        return ZoneId.of(properties.getTimezone());
    }

    @Bean
    public Clock clock(ZoneId clinicZoneId) {
        return Clock.system(clinicZoneId);
    }
}
