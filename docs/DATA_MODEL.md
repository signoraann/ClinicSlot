# Модель данных ClinicSlot

Источник истины схемы: `backend/src/main/resources/db/migration/V1__schema.sql` (Flyway).

## Нормативно-справочные

| Сущность | Назначение |
|----------|------------|
| Specialty | Специальности врачей |
| Service | Услуги (specialtyId, durationMinutes) |
| Cabinet | Кабинеты |
| CancellationReason | Причины отмены (initiator PATIENT/CLINIC) |

Деактивация через `active=false`, без каскадного удаления истории.

## Оперативные

| Сущность | Назначение |
|----------|------------|
| User (`app_user`) | Учётные записи, роль, связь doctorId/patientId |
| Patient | Пациенты (могут быть без аккаунта) |
| Doctor | Врачи |
| DoctorScheduleRule | Недельный шаблон слотов |
| ScheduleException | DAY_OFF / CUSTOM_HOURS |
| Slot | Слоты FREE/BOOKED/BLOCKED, `@Version`, unique(doctorId,startAt) |
| Appointment | Запись + статусы и отметки времени, `@Version` |
| AppointmentStatusHistory | История переходов |

## Инварианты

- Частичный unique index: не более одной активной записи на слот.
- Перенос: новая Appointment + старая CANCELLED, `rescheduled_from_id`.
- 3НФ: нет списков id строкой, связи через FK.

## Получение SQL для приложения В

Скопировать файл миграции V1 или выполнить после поднятия БД:

```powershell
docker compose exec db pg_dump -U clinicslot -d clinicslot --schema-only > docs/schema-dump.sql
```
