import sys
import os
from datetime import datetime, timedelta
import random

# Add parent directory to sys.path to import models, schemas, crud
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from database import SessionLocal
import models, crud

def seed_attendance():
    db: Session = SessionLocal()
    try:
        employees = db.query(models.Employee).all()
        hr_admin = db.query(models.Employee).filter(models.Employee.email == "admin@smarthr.io").first()
        
        if not hr_admin:
            print("HR Admin not found. Using first employee as marker.")
            hr_admin = employees[0]

        print(f"Seeding attendance for {len(employees)} employees over the last 30 days...")
        
        today = datetime.now()
        for i in range(30):
            target_date = today - timedelta(days=i)
            # Skip weekends (optional, but realistic)
            if target_date.weekday() >= 5:
                continue
                
            for emp in employees:
                # Random status: 90% chance present, 10% absent
                status = "present" if random.random() > 0.1 else "absent"
                crud.create_attendance_record(db, emp.id, status, hr_admin.id, input_date=target_date)
        
        db.commit()
        print("Attendance seeding complete.")
    except Exception as e:
        print(f"Error seeding attendance: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_attendance()
