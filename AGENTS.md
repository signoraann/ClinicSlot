# ClinicSlot — правила для агентов и разработчиков

## Назначение

Аналитическое приложение записи на приём в одном медучреждении.
Главная ценность — пять содержательных аналитических панелей.
CRUD записи и расписания нужны для достоверных данных аналитики.

## Стек

- Backend: Java 21, Spring Boot 3.5.10, Spring Security (сессии), JPA, Flyway, PostgreSQL 17
- Frontend: React + TypeScript (strict), Vite, Ant Design (ru_RU), TanStack Query, Recharts
- Infra: Docker Compose, Nginx
- Пакет backend: `by.bsuir.clinicslot`

## Архитектурные правила

1. Controller → Service → Repository. Бизнес-логика только в сервисах.
2. Не возвращать JPA Entity через API — только DTO.
3. Аналитику считать только на backend.
4. Optimistic locking (`@Version`) на Slot и Appointment.
5. Часовой пояс: `Europe/Minsk`. Хранение — `timestamptz` (UTC).
6. Справочники деактивируются, не удаляются каскадно с историей.
7. Паттерны: Repository; Strategy для трёх табличных отчётов; State-переходы статусов в enum.

## Роли

`ADMIN`, `REGISTRAR`, `DOCTOR`, `PATIENT` — одна роль на пользователя.
Права проверяются на backend независимо от UI.
PATIENT видит только свои записи; DOCTOR — только свои приёмы.

## Запрещено в проекте

Мультиарендность, ЭМК/диагнозы/рецепты, оплата, внешние МИС, JWT, Redis, Kafka, микросервисы, ML-прогнозы, mock-аналитика в итоговом коде.

## Демо-данные

Только синтетические ФИО. Seed идемпотентен, только profile `demo`.
Пароли — из environment (`DEMO_PASSWORD`, `BOOTSTRAP_ADMIN_PASSWORD`).

## Документация

См. `docs/PLAN.md`, `docs/ANALYTICS.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`.
