-- База статистики (Cloudflare D1, привязка DB). Бот создаёт таблицы сам, файл — для справки и консоли D1.
CREATE TABLE IF NOT EXISTS users (uid INTEGER PRIMARY KEY, username TEXT, name TEXT, first_ts INTEGER, last_ts INTEGER, src TEXT, starts INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, uid INTEGER NOT NULL, kind TEXT NOT NULL, niche TEXT, cur TEXT, info TEXT);
CREATE INDEX IF NOT EXISTS events_ts ON events (ts);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT);
