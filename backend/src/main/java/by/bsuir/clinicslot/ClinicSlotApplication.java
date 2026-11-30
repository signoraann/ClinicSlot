package by.bsuir.clinicslot;

import by.bsuir.clinicslot.config.ClinicSlotProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(ClinicSlotProperties.class)
public class ClinicSlotApplication {

    public static void main(String[] args) {
        SpringApplication.run(ClinicSlotApplication.class, args);
    }
}
