# ClinicSlot

Аналитическое приложение для автоматизации записи пациентов на приём в медицинском учреждении.
Клиент (React + TypeScript) и сервер (Spring Boot, REST API, JSON) работают как отдельные сервисы,
данные хранятся в PostgreSQL. Бизнес-логика реализована только на сервере.

## Состав

| Каталог | Назначение |
|---|---|
| `backend/` | Серверная часть: REST API, бизнес-логика, аналитика, миграции БД (`src/main/resources/db`) |
| `frontend/` | Клиентская часть: интерфейс, дашборды |
| `infra/nginx/` | Конфигурация nginx для клиента |
| `scripts/` | Скрипты запуска и остановки |
| `compose.yaml` | Запуск БД, сервера и клиента в Docker |

## Требования

- Windows 10 и выше (или Linux/macOS)
- Docker Desktop (Docker Compose v2)
- Свободные порты: 80 (клиент), 8080 (сервер), 5432 (БД)

Среда разработки не нужна.

## Быстрый запуск (демо)

Windows (PowerShell), из корня репозитория:

```powershell
.\scripts\start-demo.ps1
```

Linux/macOS:

```bash
./scripts/start-demo.sh
```

Скрипт создаёт `.env` из `.env.example`, включает профиль `demo` и запускает все сервисы.
Первый запуск занимает несколько минут: собираются образы и заполняется демо-база.

После запуска:

- интерфейс: http://localhost/
- проверка сервера: http://localhost:8080/actuator/health

## Демо-пользователи

Пароль у всех: `DemoPass123!` (меняется переменной `DEMO_PASSWORD`).

| Логин | Роль |
|---|---|
| `admin` | Администратор |
| `registrar` | Регистратор |
| `doctor1` | Врач |
| `patient1` | Пациент |

Демо-данные (врачи, пациенты, записи за последние месяцы) синтетические.

## Остановка

```powershell
.\scripts\stop.ps1
```

Полная очистка вместе с базой данных:

```powershell
docker compose down -v
```

## Настройка

Параметры задаются в файле `.env` (образец: `.env.example`):

| Переменная | Значение по умолчанию | Назначение |
|---|---|---|
| `CLINICSLOT_CANCEL_HOURS` | 2 | За сколько часов до приёма отмена считается поздней |
| `CLINICSLOT_MAX_ACTIVE_APPOINTMENTS` | 5 | Максимум активных записей у пациента |
| `CLINICSLOT_CHECKIN_MINUTES_BEFORE` | 60 | За сколько минут открывается регистрация прихода |
| `CLINICSLOT_NOSHOW_GRACE_MINUTES` | 15 | Через сколько минут запись считается неявкой |
| `CLINICSLOT_WAIT_THRESHOLD_MINUTES` | 15 | Порог «долгого» ожидания в аналитике |
| `CLINICSLOT_SLOT_HORIZON_DAYS` | 45 | На сколько дней вперёд создаются слоты |

## Тесты

Серверная часть (нужны JDK 21 и запущенный Docker):

```powershell
cd backend
.\mvnw test
```

Клиентская часть:

```powershell
cd frontend
npm install
npm run typecheck
npm run lint
```

## Разработка без Docker

```powershell
docker compose up -d db
cd backend
.\mvnw spring-boot:run
cd ..\frontend
npm install
npm run dev
```

Клиент при разработке доступен по адресу http://127.0.0.1:5173.
