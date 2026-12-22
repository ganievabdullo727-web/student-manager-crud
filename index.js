const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(__dirname, "public")));

const db = new Pool(process.env.DATABASE_URL ? {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: true },
    max: 3,
    connectionTimeoutMillis: 10000
} : {
    host: "127.0.0.1",
    port: 5433,
    user: "student",
    password: "student123",
    database: "school"
});

app.get("/health", async (req, res) => {
    await db.query("SELECT 1");
    res.json({ status: "ok" });
});

app.get("/students", async (req, res) => {
    const limit = Number(req.query.limit ?? 100);
    const offset = Number(req.query.offset ?? 0);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
        !Number.isInteger(offset) || offset < 0) {
        return res.status(400).json({ message: "Invalid limit or offset" });
    }

    const result = await db.query(
        "SELECT * FROM students ORDER BY id LIMIT $1 OFFSET $2",
        [limit, offset]
    );
    res.json(result.rows);
});

app.get("/students/:id", async (req, res) => {
    const result = await db.query(
        "SELECT * FROM students WHERE id = $1",
        [req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(result.rows[0]);
});

app.post("/students", async (req, res) => {
    const { name, age = null, xp = 0 } = req.body ?? {};

    if (!isValidStudent(name, age, xp)) {
        return res.status(400).json({ message: "Invalid student data" });
    }

    const result = await db.query(
        "INSERT INTO students (name, age, xp) VALUES ($1, $2, $3) RETURNING *",
        [name.trim(), age, xp]
    );
    res.status(201).json(result.rows[0]);
});

app.put("/students/:id", async (req, res) => {
    const { name, age = null, xp = 0 } = req.body ?? {};

    if (!isValidStudent(name, age, xp)) {
        return res.status(400).json({ message: "Invalid student data" });
    }

    const result = await db.query(
        "UPDATE students SET name = $1, age = $2, xp = $3 WHERE id = $4 RETURNING *",
        [name.trim(), age, xp, req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(result.rows[0]);
});

app.delete("/students/:id", async (req, res) => {
    const result = await db.query(
        "DELETE FROM students WHERE id = $1 RETURNING *",
        [req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted", student: result.rows[0] });
});

function isValidStudent(name, age, xp) {
    return typeof name === "string" && name.trim().length > 0 &&
        name.trim().length <= 100 &&
        (age === null || (Number.isInteger(age) && age > 0 && age <= 2147483647)) &&
        Number.isInteger(xp) && xp >= 0 && xp <= 2147483647;
}

app.use((err, req, res, next) => {
    if (err.code === "22P02" || err.code === "22003" || err.status === 400) {
        return res.status(400).json({ message: "Invalid request" });
    }

    console.error(err.message);
    res.status(500).json({ message: "Internal server error" });
});

async function start() {
    try {
        if (process.env.RENDER && !process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
        await db.query("SELECT 1");
        const port = Number(process.env.PORT) || 3000;
        const host = process.env.RENDER ? "0.0.0.0" : "127.0.0.1";
        app.listen(port, host, () => {
            console.log("Student Manager: http://localhost:" + port);
            console.log("API: http://localhost:" + port + "/students");
        });
    } catch (error) {
        console.error("PostgreSQL connection failed:", error.message);
        await db.end();
        process.exitCode = 1;
    }
}

module.exports = app;

if (require.main === module && !process.env.VERCEL) {
    start();
}
