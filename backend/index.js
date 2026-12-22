const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Подключение к PostgreSQL в Docker (только локальный проект).
const db = new Pool({
    host: "127.0.0.1",
    port: 5433,
    user: "student",
    password: "student123",
    database: "school"
});

// 1. GET — получить всех студентов.
app.get("/students", async (req, res) => {
    const limit = Number(req.query.limit ?? 100);
    const offset = Number(req.query.offset ?? 0);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isInteger(offset) || offset < 0) {
        return res.status(400).json({ message: "Неверный limit или offset" });
    }

    const result = await db.query(
        "SELECT * FROM students ORDER BY id LIMIT $1 OFFSET $2",
        [limit, offset]
    );
    res.json(result.rows);
});

// 2. GET — получить одного студента по ID.
app.get("/students/:id", async (req, res) => {
    const result = await db.query(
        "SELECT * FROM students WHERE id = $1",
        [req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Студент не найден" });
    }

    res.json(result.rows[0]);
});

// 3. POST — добавить студента.
app.post("/students", async (req, res) => {
    const { name, age = null, xp = 0 } = req.body ?? {};

    if (!isValidStudent(name, age, xp)) {
        return res.status(400).json({ message: "Неверные данные студента" });
    }

    const result = await db.query(
        "INSERT INTO students (name, age, xp) VALUES ($1, $2, $3) RETURNING *",
        [name.trim(), age, xp]
    );
    res.status(201).json(result.rows[0]);
});

// 4. PUT — изменить студента по ID.
app.put("/students/:id", async (req, res) => {
    const { name, age = null, xp = 0 } = req.body ?? {};

    if (!isValidStudent(name, age, xp)) {
        return res.status(400).json({ message: "Неверные данные студента" });
    }

    const result = await db.query(
        "UPDATE students SET name = $1, age = $2, xp = $3 WHERE id = $4 RETURNING *",
        [name.trim(), age, xp, req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Студент не найден" });
    }

    res.json(result.rows[0]);
});

// 5. DELETE — удалить студента по ID.
app.delete("/students/:id", async (req, res) => {
    const result = await db.query(
        "DELETE FROM students WHERE id = $1 RETURNING *",
        [req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Студент не найден" });
    }

    res.json({ message: "Студент удалён", student: result.rows[0] });
});

// Проверка данных из req.body до записи в базу.
function isValidStudent(name, age, xp) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
        return false;
    }

    if (age !== null && (!Number.isInteger(age) || age < 1 || age > 2147483647)) {
        return false;
    }

    return Number.isInteger(xp) && xp >= 0 && xp <= 2147483647;
}

// Express 5 передаёт сюда ошибки SQL и других async-функций.
app.use((error, req, res, next) => {
    if (error.code === "22P02" || error.code === "22003" || error.status === 400) {
        return res.status(400).json({ message: "Неверный запрос" });
    }

    console.error(error.message);
    res.status(500).json({ message: "Ошибка сервера" });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, "127.0.0.1", () => {
    console.log("Сайт: http://localhost:" + port);
});
