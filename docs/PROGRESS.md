# Прогресс ClinicSlot

## Текущий статус — готово к демо

- [x] Этап 1: план, AGENTS, DECISIONS, ANALYTICS
- [x] Этап 2: backend foundation + Flyway + auth + seed
- [x] Этап 3: schedule + appointments
- [x] Этап 4: analytics + reports + tests
- [x] Этап 5–6: frontend (5 панелей, CRUD, мастер записи)
- [x] Этап 7: docker + docs + проверки

## Проверки

- Backend `test`: 16/16 OK (Testcontainers PostgreSQL 17)
- Backend `package`: OK
- Frontend typecheck + build: OK
- `docker compose config`: OK (явное `name: clinicslot` из‑за кириллицы в пути)
- Demo up: OK — 3011 appointments, session login + analytics через Nginx

## Исправления по ходу

- Пути справочников: `/api/v1/references/...`
- Аналитика только для ADMIN
- Demo fixture: `LocalTime.of(9,0).plusMinutes(i*30)` вместо minute=60
- Session cookie: `HttpSessionSecurityContextRepository` на JSON login filter
