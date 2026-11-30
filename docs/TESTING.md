# Тестирование ClinicSlot

## Команды

### Backend

```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.1.8-hotspot"  # путь к JDK 21+
java -classpath ".mvn\wrapper\maven-wrapper.jar" "-Dmaven.multiModuleProjectDirectory=$PWD" org.apache.maven.wrapper.MavenWrapperMain test
java -classpath ".mvn\wrapper\maven-wrapper.jar" "-Dmaven.multiModuleProjectDirectory=$PWD" org.apache.maven.wrapper.MavenWrapperMain -DskipTests package
```

Либо при установленном JAVA_HOME: `.\mvnw.cmd test` / `.\mvnw.cmd -DskipTests package`.

### Frontend

```powershell
cd frontend
npm ci
npm run typecheck
npm run lint
npm run build
```

### Docker

```powershell
docker compose config
.\scripts\start-demo.ps1
```

## Фактические результаты (прогон при разработке)

| Проверка | Результат | Дата |
|----------|-----------|------|
| Backend `package` (skipTests) | BUILD SUCCESS | 2026-10-31 |
| Backend `test` | Tests run: 16, Failures: 0, Errors: 0 (в т.ч. Testcontainers PostgreSQL 17) | 2026-10-31 |
| Frontend `typecheck` | OK | 2026-10-31 |
| Frontend `build` | OK | 2026-10-31 |
| Docker Compose demo | OK: healthy db/backend/frontend; seed 3011 appointments; login+analytics через :8080 и Nginx :80 | 2026-10-31 |

Покрытие unit/integration: переходы статусов, аналитические формулы (загрузка 60%, перенос, ожидание, пустой период, no-show vs cancel), CSV injection, double-book + IDOR (Testcontainers).

Playwright smoke E2E: не запускался автоматически в этой среде (опционально после demo up).

Не утверждается отсутствие уязвимостей — security scan не выполнялся.
