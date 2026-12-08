CREATE TABLE IF NOT EXISTS users (
 id SERIAL PRIMARY KEY, full_name TEXT NOT NULL, username TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('student','teacher','attendant','admin','supervisor')),
 student_id TEXT UNIQUE, career TEXT, title TEXT, active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS items (
 id SERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, category TEXT NOT NULL,
 brand TEXT DEFAULT '', model TEXT DEFAULT '', serial_number TEXT DEFAULT '', location TEXT NOT NULL DEFAULT 'Laboratorio 1',
 status TEXT NOT NULL DEFAULT 'AVAILABLE' CHECK(status IN ('AVAILABLE','RESERVED','LOANED','DAMAGED','MAINTENANCE','LOST')),
 condition TEXT NOT NULL DEFAULT 'Bueno', notes TEXT DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS loans (
 id SERIAL PRIMARY KEY, item_id INTEGER NOT NULL REFERENCES items(id), student_id INTEGER NOT NULL REFERENCES users(id),
 teacher_id INTEGER REFERENCES users(id), reviewer_id INTEGER REFERENCES users(id), attendant_id INTEGER REFERENCES users(id),
 purpose TEXT NOT NULL, requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), due_at DATE NOT NULL,
 status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK(status IN ('REQUESTED','APPROVED','REJECTED','DELIVERED','RETURNED','OVERDUE')),
 teacher_note TEXT DEFAULT '', delivery_condition TEXT DEFAULT '', return_condition TEXT DEFAULT '', returned_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS events (
 id SERIAL PRIMARY KEY, actor_id INTEGER REFERENCES users(id), actor_name TEXT NOT NULL,
 action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, details TEXT DEFAULT '',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS incidents (
 id SERIAL PRIMARY KEY, item_id INTEGER REFERENCES items(id), reporter_id INTEGER REFERENCES users(id),
 kind TEXT NOT NULL, description TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'OPEN',
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS loans_reviewer_status_idx ON loans(reviewer_id,status);
