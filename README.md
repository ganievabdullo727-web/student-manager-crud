# Student Manager — CRUD

Простой учебный проект: **Node.js + Express + PostgreSQL + Docker**.
Frontend построен на обычных HTML, CSS и JavaScript.

## Где находится код?

```text
student-manager-crud/
├── backend/
│   └── index.js      # Express, подключение к БД, 5 API
├── frontend/
│   ├── index.html    # форма и таблица
│   ├── style.css     # дизайн
│   └── app.js        # fetch и обработка кнопок
├── compose.yaml     # PostgreSQL в Docker
├── init.sql         # создание таблицы + тестовые данные
├── queries.sql      # 5 примеров SQL
└── package.json     # зависимости и команды npm
```

## Как запустить

Установи Node.js и Docker Desktop. Запусти Docker Desktop, затем:

```bash
git clone https://github.com/ganievabdullo727-web/student-manager-crud.git
cd student-manager-crud

docker compose up -d --wait
npm install
npm start
```

Открой **http://localhost:3000**.

Если файлы уже скачаны, достаточно зайти в папку проекта и выполнить три последние команды.

## Как работает проект

1. Пользователь нажимает кнопку в таблице.
2. Frontend отправляет запрос через `fetch`.
3. Express принимает запрос и выполняет SQL через `pg`.
4. PostgreSQL возвращает результат.
5. Frontend обновляет таблицу.

## 5 REST API-запросов

| Метод | URL | SQL | Действие |
| --- | --- | --- | --- |
| GET | /students | SELECT | Все студенты |
| GET | /students/:id | SELECT WHERE | Один студент |
| POST | /students | INSERT | Добавить |
| PUT | /students/:id | UPDATE | Изменить |
| DELETE | /students/:id | DELETE | Удалить |

`req.params.id` — ID из URL, `req.body` — данные формы, `req.query` — параметры поиска и пагинации.

Для POST и PUT передавай JSON:

```json
{
    "name": "Alex",
    "age": 18,
    "xp": 500
}
```

`age` может быть `null`. Для проверки в браузере открой
http://localhost:3000/students или http://localhost:3000/students?limit=2&offset=0.

Добавлять, изменять, смотреть и удалять студента можно через интерфейс.

## PostgreSQL в терминале

```bash
docker compose exec postgres psql -U student -d school
```

```sql
\dt
SELECT * FROM students;
SELECT * FROM students WHERE age IS NULL;
\q
```

Запуск пяти примеров SQL из файла:

```bash
docker compose exec -T postgres psql -U student -d school < queries.sql
```

Примеры выполняются внутри транзакции, поэтому изменения строк отменяются в конце.

- `id` — уникальный номер записи.
- `name` — строка, обязательная.
- `age` — целое число или NULL.
- `xp` — целое неотрицательное число.

Значения `$1`, `$2` и т. д. — параметры SQL. Они защищают запрос от SQL-инъекций.

## Остановка

В терминале сервера нажми Ctrl+C, затем:

```bash
docker compose down
```

PostgreSQL сохраняет данные в Docker volume. Пароль в этом репозитории — только локальный учебный пароль. Облачных ключей и реальных данных нет.
