CREATE TABLE IF NOT EXISTS students (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER CHECK (age IS NULL OR age > 0),
    xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0)
);

INSERT INTO students (name, age, xp)
VALUES
    ('Alex', 20, 500),
    ('Sam', 21, 750),
    ('Jordan', NULL, 300);
