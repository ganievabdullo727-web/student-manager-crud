# Student Manager

Учебный проект PostgreSQL + Express: пять REST API-маршрутов и простая HTML-таблица. В SQL-файле только вымышленные учебные записи. Пароль Docker — исключительно локальный демонстрационный пароль.

## Запуск

1. Запустить Docker Desktop.
2. В папке проекта:

```bash
docker compose up -d
docker compose ps
npm install
npm start
```

Интерфейс: http://localhost:3000

Backend API: http://localhost:3000/students

В таблице откройте запись, добавьте нового студента, измените его и удалите. Пять маршрутов REST API приведены ниже. Список загружает до 100 записей.

## SQL напрямую

```bash
docker compose exec postgres psql -U student -d school
```

Внутри psql:

```sql
\dt
SELECT * FROM students;
SELECT * FROM students WHERE xp > 400 ORDER BY xp DESC;
SELECT * FROM students WHERE age IS NULL;
SELECT * FROM students ORDER BY id LIMIT 2 OFFSET 1;
\q
```

## REST CRUD (в другом терминале)

```bash
curl http://localhost:3000/students
curl -X POST http://localhost:3000/students -H 'Content-Type: application/json' -d '{"name":"Casey","age":18,"xp":200}'
curl http://localhost:3000/students/1
curl -X PUT http://localhost:3000/students/1 -H 'Content-Type: application/json' -d '{"name":"Alex","age":20,"xp":900}'
curl http://localhost:3000/students?limit=2
curl -X DELETE http://localhost:3000/students/3
```

## Остановка базы

```bash
docker compose down
```

Данные сохраняются в именованном volume. init.sql запускается при первой инициализации базы.

## Облачное размещение

Backend может работать на Render с переменной окружения `DATABASE_URL` (строка подключения к PostgreSQL). Никогда не добавляйте её в GitHub. Frontend размещается на Vercel; запросы к /students перенаправляются на backend. Локальная версия продолжает использовать Docker.
