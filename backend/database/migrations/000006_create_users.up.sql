CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(name) <= 72),
    email TEXT NOT NULL UNIQUE CHECK (length(email) <= 72),
    password_hash TEXT NOT NULL
);
