-- 5 учебных CRUD-запросов.
-- ROLLBACK в конце отменяет учебные изменения.

BEGIN;

-- 1. READ — показать студентов.
SELECT * FROM students ORDER BY id;

-- 2. READ — отфильтровать и отсортировать.
SELECT * FROM students WHERE xp >= 500 ORDER BY xp DESC LIMIT 5;

-- 3. CREATE — добавить запись.
INSERT INTO students (name, age, xp)
VALUES ('Practice Student', 18, 100)
RETURNING *;

-- 4. UPDATE — изменить XP.
UPDATE students SET xp = 250
WHERE name = 'Practice Student'
RETURNING *;

-- 5. DELETE — удалить запись.
DELETE FROM students
WHERE name = 'Practice Student'
RETURNING *;

ROLLBACK;
