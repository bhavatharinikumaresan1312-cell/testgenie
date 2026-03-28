import sqlite3
import uuid
import bcrypt

from datetime import datetime, timezone

DB_PATH = 'testgen.db'

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

cur.execute('''CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    avatar TEXT,
    provider TEXT DEFAULT 'local',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)''')

uid = str(uuid.uuid4())
pw  = bcrypt.hashpw(b'admin123', bcrypt.gensalt()).decode()

now = datetime.now(timezone.utc).isoformat()
cur.execute('DELETE FROM users WHERE email=?', ('admin@testgen.com',))
cur.execute(
    'INSERT INTO users (id,name,email,password,provider,is_active,created_at) VALUES (?,?,?,?,?,?,?)',
    (uid, 'Admin User', 'admin@testgen.com', pw, 'local', 1, now)
)
conn.commit()

rows = cur.execute('SELECT id, email, name FROM users').fetchall()
print(f"DB: {DB_PATH}")
print(f"Users: {len(rows)}")
for r in rows:
    print(f"  email={r[1]}  name={r[2]}  id={r[0][:8]}...")
conn.close()
