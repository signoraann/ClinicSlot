# Руководство по установке (Windows 10+)

## Вариант A — Docker Compose (рекомендуется)

1. Установите Docker Desktop.
2. Скопируйте `.env.example` в `.env`, задайте пароли.
3. Демо:

```powershell
.\scripts\start-demo.ps1
```

4. Откройте http://localhost/
5. Health: http://localhost:8080/actuator/health

Остановка: `.\scripts\stop.ps1` (том PostgreSQL сохраняется).

### Локальная сеть (сервер и браузер на разных ПК)

На сервере:

```powershell
.\scripts\start-demo.ps1
```

Узнайте IP: `ipconfig`. Разрешите входящие порты 80 (и при необходимости 8080) в брандмауэре Windows.
На клиенте откройте `http://<IP-сервера>/`.

Контейнеры на одном ПК — не разные физические узлы.

## Вариант B — без Docker (разработка)

1. PostgreSQL 17, БД/пользователь из `.env.example`.
2. JDK 21+, Node.js 22+.
3. Backend: `cd backend` → `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"`.
4. Frontend: `cd frontend` → `npm ci` → `npm run dev`.

## Production-заметки

- За HTTPS: reverse proxy + `COOKIE_SECURE=true`.
- Первый ADMIN: задайте `BOOTSTRAP_ADMIN_PASSWORD` (без demo-профиля).
- Не коммитьте `.env` и TLS-ключи.

## Backup / restore

```powershell
docker compose exec db pg_dump -U clinicslot clinicslot > backup.sql
Get-Content backup.sql | docker compose exec -T db psql -U clinicslot clinicslot
```
