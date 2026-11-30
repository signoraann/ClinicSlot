# ClinicSlot — запись на приём

Аналитическое приложение автоматизации записи пациентов на приём в одном медицинском учреждении.
Главная ценность — пять панелей аналитики по потоку пациентов, загрузке врачей, услугам, отменам и времени ожидания.

## Стек

- Backend: Java 21, Spring Boot 3.5.10, Spring Security (сессии + CSRF), JPA, Flyway, PostgreSQL 17
- Frontend: React 18, TypeScript, Vite 6, Ant Design (ru_RU), TanStack Query, Recharts
- Infra: Docker Compose, Nginx

## Быстрый демо-запуск (Windows 10+)

Требуется Docker Desktop.

```powershell
copy .env.example .env
.\scripts\start-demo.ps1
```

Откройте http://localhost/

| Логин | Роль | Пароль |
|-------|------|--------|
| `admin` | ADMIN | из `DEMO_PASSWORD` (по умолчанию `DemoPass123!`) |
| `registrar` | REGISTRAR | то же |
| `doctor1` | DOCTOR | то же |
| `patient1` | PATIENT | то же |

Остановка: `.\scripts\stop.ps1`

## Локальная разработка

1. PostgreSQL 17, создать БД `clinicslot`.
2. Backend: `cd backend` → `.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=demo`
3. Frontend: `cd frontend` → `npm ci` → `npm run dev` (прокси `/api` → `:8080`)

## Документация

- [Установка](docs/INSTALLATION.md)
- [Руководство пользователя](docs/USER_GUIDE.md)
- [Аналитика](docs/ANALYTICS.md)
- [Архитектура](docs/ARCHITECTURE.md)
- [Модель данных](docs/DATA_MODEL.md)
- [Тестирование](docs/TESTING.md)
- [Демо-сценарий](docs/DEMO_SCENARIO.md)
- [Решения](docs/DECISIONS.md)

## Лицензия

Учебный курсовой проект.
