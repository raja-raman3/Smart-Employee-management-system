"""
Utility script to fix employees missing resume data in SmartHR.
Populates an empty resume_text with a default professional summary.
"""
import os
import sys

# Ensure imports work from backend dir
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal
import models

def fix_missing_resumes():
    print("Checking for employees missing resume data...")
    db = SessionLocal()
    try:
        employees = db.query(models.Employee).all()
        fixed_count = 0
        
        for emp in employees:
            if not emp.resume_text or len(emp.resume_text.strip()) < 10:
                emp.resume_text = f"Experienced professional with background in {emp.department.name}. Highly motivated individual with strong focus on performance and team collaboration. Looking to leverage existing expertise in {emp.department.name} roles."
                fixed_count += 1
        
        if fixed_count > 0:
            db.commit()
            print(f"Success: Updated {fixed_count} employees with default resume data.")
        else:
            print("No employees found with missing resumes.")

    except Exception as e:
        db.rollback()
        print(f"Fix failed: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    fix_missing_resumes()
