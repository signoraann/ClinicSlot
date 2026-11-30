# ClinicSlot Frontend

React + TypeScript SPA: запись на приём и аналитика клиники.

## Стек

- React 18.3.1, Vite 6.0.x, TypeScript 5.7
- Ant Design 5.23 (ru_RU), TanStack Query 5.62, Recharts 2.15
- React Router 6.28

## Запуск

```bash
cd frontend
npm install
npm run dev
```

Откройте http://localhost:5173. API проксируется на `http://localhost:8080` (`/api`).

## Скрипты

- `npm run dev` — режим разработки
- `npm run build` — production-сборка
- `npm run typecheck` — проверка TypeScript
- `npm run lint` — ESLint
- `npm run preview` — просмотр production-сборки

## Docker

```bash
docker build -t clinicslot-frontend .
docker run --rm -p 80:80 clinicslot-frontend
```

Nginx раздаёт статику и проксирует `/api/` на сервис `backend:8080`.
