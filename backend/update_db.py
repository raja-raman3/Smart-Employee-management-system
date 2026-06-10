import sqlite3

db_path = "sql_app.db"
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute("ALTER TABLE employees ADD COLUMN is_hr BOOLEAN DEFAULT 0")
    print("Added is_hr column")
except sqlite3.OperationalError:
    print("is_hr column already exists")

try:
    cursor.execute("ALTER TABLE employees ADD COLUMN level INTEGER DEFAULT 1")
    print("Added level column")
except sqlite3.OperationalError:
    print("level column already exists")

conn.commit()
conn.close()
print("Database schema updated successfully.")
