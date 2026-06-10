from database import SessionLocal
import models

db = SessionLocal()
emps = db.query(models.Employee).limit(5).all()
for e in emps:
    print(f"ID: {e.id}, Name: {e.name}, Resume Len: {len(e.resume_text) if e.resume_text else 0}")
db.close()
