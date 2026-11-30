# Архитектура ClinicSlot

## Клиент–сервер

Клиент (React) и сервер (Spring Boot) могут размещаться на разных узлах.
В production Nginx отдаёт статику frontend и проксирует `/api` на backend.
Бизнес-логика только на сервере; аналитика не считается в браузере.

```
[Браузер] → Nginx (:80) → /        → static SPA
                         → /api/**  → Spring Boot (:8080) → PostgreSQL (:5432)
```

Разные физические узлы (для ТЗ): ПК-сервер с Docker Compose; ПК-клиент открывает `http://<IP-сервера>/`.
Контейнеры на одном хосте не считаются разными узлами.

## Слои backend

Controller → Service → Repository (Spring Data JPA) → PostgreSQL.
DTO на границе API. Entity не возвращаются клиенту.

Пакет: `by.bsuir.clinicslot` — модули auth, users, references, patients, doctors, schedule, appointments, analytics, reports, common, demo.

## Паттерны

1. **Repository** — доступ к данным через Spring Data.
2. **Strategy** — `ReportStrategy` + реализации APPOINTMENTS / DOCTOR_LOAD / SERVICES, выбор в `ReportService`.
3. **State-переходы** — `AppointmentStatus.canTransitionTo(...)`.

## Безопасность

HTTP-сессии, BCrypt, CSRF cookie `XSRF-TOKEN` + заголовок `X-XSRF-TOKEN`, роли ADMIN/REGISTRAR/DOCTOR/PATIENT.
Права проверяются на backend независимо от UI.

## Версии (январь 2026)

| Компонент | Версия |
|-----------|--------|
| Spring Boot | 3.5.10 |
| Java | 21 |
| PostgreSQL | 17.2 |
| Node.js (сборка) | 22 |
| React | 18.3.x |
| Ant Design | 5.23.x |
| Vite | 6.x |

Обоснование: стабильные релизы линеек, существовавшие к январю 2026; Spring Boot 3.5.10 — patch от 22.01.2026.
