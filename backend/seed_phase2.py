"""
Seed Phase 2 script for SmartHR.
Updates existing database with Phase 2 metrics:
- Realistic salaries and market averages
- Hours worked for burnout detection
- Mentor statuses and assignments
- Hashed passwords for all employees
"""
import os
import sys
import random
from datetime import datetime

# Ensure imports work from backend dir
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal
import models, auth

def seed_phase2():
    print("Updating SmartHR database with Phase 2 metrics...")
    db = SessionLocal()
    try:
        employees = db.query(models.Employee).all()
        if not employees:
            print("Error: No employees found. Please run seed.py first.")
            return

        # Default password for all employees for demo purposes
        default_pw_hash = auth.get_password_hash("password123")
        
        # Select some employees to be mentors (about 20%)
        potential_mentors = random.sample(employees, int(len(employees) * 0.2))
        mentor_ids = [m.id for m in potential_mentors]

        for emp in employees:
            # 1. Update Password
            emp.password_hash = default_pw_hash
            
            # 2. Update Salary Metrics
            # Base salary between 40k and 150k
            emp.base_salary = round(random.uniform(40000, 150000), -2)
            # Market average: +/- 10% of base, or sometimes significantly higher to trigger "underpaid"
            if random.random() < 0.2: # 20% chance of being significantly underpaid
                emp.market_avg_salary = round(emp.base_salary * random.uniform(1.2, 1.4), -2)
            else:
                emp.market_avg_salary = round(emp.base_salary * random.uniform(0.9, 1.1), -2)
                
            # 3. Update Hours Worked (140-220 hours)
            emp.hours_worked_this_month = round(random.uniform(140, 220), 1)
            
            # 4. Set Mentor Status
            if emp.id in mentor_ids:
                emp.is_mentor = True
            else:
                emp.is_mentor = False
                # Assign a random mentor from the same department if possible
                dept_mentors = [m for m in potential_mentors if m.department_id == emp.department_id and m.id != emp.id]
                if dept_mentors:
                    emp.mentor_id = random.choice(dept_mentors).id
                elif potential_mentors:
                    emp.mentor_id = random.choice(potential_mentors).id

        db.commit()
        print(f"Success: Updated {len(employees)} employees with Phase 2 data.")
        print("Done: Phase 2 seeding complete! Use 'password123' to login.")

    except Exception as e:
        db.rollback()
        print(f"Seed Phase 2 failed: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_phase2()
