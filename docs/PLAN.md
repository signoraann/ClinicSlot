# План реализации ClinicSlot

## Цель

Работоспособное аналитическое приложение «ClinicSlot — запись на приём» для курсового проекта.

## Версии (январь 2026)

| Компонент | Версия | Обоснование |
|-----------|--------|-------------|
| Java | 21 LTS | Актуальный LTS для Spring Boot 3.5 |
| Spring Boot | 3.5.10 | Стабильный релиз линейки 3.5 (22.01.2026) |
| PostgreSQL | 17 | Требование ТЗ; актуальная major-версия |
| Node.js | 22 LTS | Сборка frontend |
| React | 18.3.x | Стабильная линия с экосистемой Ant Design / Vite |
| Ant Design | 5.23.x | Русская локаль, формы, даты |
| Vite | 6.0.x | Актуальный бандлер на январь 2026 |
| Recharts | 2.15.x | Графики для дашбордов |

## Этапы

1. **Документация и схема** — PLAN, AGENTS, DECISIONS, ANALYTICS, Flyway V1.
2. **Backend foundation** — Security (сессии + CSRF), users, references, patients, doctors, demo-seed.
3. **Операции** — schedule rules, slot generation, appointments, статусы, optimistic lock.
4. **Аналитика и отчёты** — 5 панелей + Strategy отчётов + тесты формул.
5. **Frontend** — layout, 5 панелей, мастер записи, CRUD по ролям.
6. **Инфра** — Docker Compose, Nginx, скрипты Windows/Linux.
7. **Проверки** — tests, build, demo up, документация результатов.

## Приоритет при нехватке времени

Корректность модели и пяти панелей > украшения CRUD.
