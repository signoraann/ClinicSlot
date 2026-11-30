# Приложение Б — рекомендуемые файлы для листинга

Бизнес-логика (сервисы записи, расписания, аналитики):

1. `backend/src/main/java/by/bsuir/clinicslot/service/AppointmentService.java`
2. `backend/src/main/java/by/bsuir/clinicslot/service/SlotGenerationService.java`
3. `backend/src/main/java/by/bsuir/clinicslot/service/ScheduleService.java` (если есть)
4. `backend/src/main/java/by/bsuir/clinicslot/service/AnalyticsService.java`
5. `backend/src/main/java/by/bsuir/clinicslot/domain/enums/AppointmentStatus.java`
6. `backend/src/main/java/by/bsuir/clinicslot/report/ReportService.java`
7. `backend/src/main/java/by/bsuir/clinicslot/report/AppointmentsReportStrategy.java`
8. `backend/src/main/resources/db/migration/V1__schema.sql`

Не включать: пароли, `.env`, секреты, `node_modules`, `target`.
