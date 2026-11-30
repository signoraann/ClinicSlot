package by.bsuir.clinicslot.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "clinicslot")
public class ClinicSlotProperties {

    private String timezone = "Europe/Minsk";
    private int cancelHours = 2;
    private int maxActiveAppointments = 5;
    private int checkinMinutesBefore = 60;
    private int noshowGraceMinutes = 15;
    private int waitThresholdMinutes = 15;
    private int slotHorizonDays = 45;
    private int loadHighThreshold = 90;
    private int loadLowThreshold = 40;
    private String bootstrapAdminUsername = "admin";
    private String bootstrapAdminPassword = "";
    private String demoPassword = "DemoPass123!";
    private String demoReferenceDate = "";

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public int getCancelHours() { return cancelHours; }
    public void setCancelHours(int cancelHours) { this.cancelHours = cancelHours; }
    public int getMaxActiveAppointments() { return maxActiveAppointments; }
    public void setMaxActiveAppointments(int maxActiveAppointments) { this.maxActiveAppointments = maxActiveAppointments; }
    public int getCheckinMinutesBefore() { return checkinMinutesBefore; }
    public void setCheckinMinutesBefore(int checkinMinutesBefore) { this.checkinMinutesBefore = checkinMinutesBefore; }
    public int getNoshowGraceMinutes() { return noshowGraceMinutes; }
    public void setNoshowGraceMinutes(int noshowGraceMinutes) { this.noshowGraceMinutes = noshowGraceMinutes; }
    public int getWaitThresholdMinutes() { return waitThresholdMinutes; }
    public void setWaitThresholdMinutes(int waitThresholdMinutes) { this.waitThresholdMinutes = waitThresholdMinutes; }
    public int getSlotHorizonDays() { return slotHorizonDays; }
    public void setSlotHorizonDays(int slotHorizonDays) { this.slotHorizonDays = slotHorizonDays; }
    public int getLoadHighThreshold() { return loadHighThreshold; }
    public void setLoadHighThreshold(int loadHighThreshold) { this.loadHighThreshold = loadHighThreshold; }
    public int getLoadLowThreshold() { return loadLowThreshold; }
    public void setLoadLowThreshold(int loadLowThreshold) { this.loadLowThreshold = loadLowThreshold; }
    public String getBootstrapAdminUsername() { return bootstrapAdminUsername; }
    public void setBootstrapAdminUsername(String bootstrapAdminUsername) { this.bootstrapAdminUsername = bootstrapAdminUsername; }
    public String getBootstrapAdminPassword() { return bootstrapAdminPassword; }
    public void setBootstrapAdminPassword(String bootstrapAdminPassword) { this.bootstrapAdminPassword = bootstrapAdminPassword; }
    public String getDemoPassword() { return demoPassword; }
    public void setDemoPassword(String demoPassword) { this.demoPassword = demoPassword; }
    public String getDemoReferenceDate() { return demoReferenceDate; }
    public void setDemoReferenceDate(String demoReferenceDate) { this.demoReferenceDate = demoReferenceDate; }
}
