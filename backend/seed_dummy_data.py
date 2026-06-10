import sys
import os

# Add the current directory to sys.path for internal imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, engine
import models
from auth import get_password_hash

def seed():
    # Ensure tables are created
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # 1. Clear existing data (optional, but good for a fresh 50-count)
    # db.query(models.Task).delete()
    # db.query(models.EmployeeSkill).delete()
    # db.query(models.Employee).delete()
    # db.query(models.Department).delete()
    # db.commit()

    # 2. Departments
    depts = ["Engineering", "Human Resources", "Sales & Marketing", "Operations", "Product Management"]
    dept_objs = {}
    for dname in depts:
        existing = db.query(models.Department).filter(models.Department.name == dname).first()
        if not existing:
            dept = models.Department(name=dname)
            db.add(dept)
            db.commit()
            db.refresh(dept)
            dept_objs[dname] = dept
        else:
            dept_objs[dname] = existing

    # 3. Dummy Employees (50)
    import random
    first_names = ["Arjun", "Deepa", "Karthik", "Priya", "Rahul", "Ananya", "Vikram", "Sita", "Sanjay", "Meera", 
                   "Vijay", "Lakshmi", "Rohan", "Sneha", "Aditya", "Ishani", "Karan", "Tanvi", "Amit", "Pooja"]
    last_names = ["Sharma", "Verma", "Iyer", "Nair", "Patel", "Reddy", "Gupta", "Singh", "Das", "Joshi"]
    
    print(f"Seeding 50 employees...")
    
    for i in range(1, 51):
        fname = random.choice(first_names)
        lname = random.choice(last_names)
        fullname = f"{fname} {lname}"
        email = f"{fname.lower()}.{lname.lower()}.{i}@smarthr.io"
        
        # Check if email exists
        if db.query(models.Employee).filter(models.Employee.email == email).first():
            continue
            
        emp = models.Employee(
            name=fullname,
            email=email,
            department_id=random.choice(list(dept_objs.values())).id,
            password_hash=get_password_hash("password123"),
            employee_id_str=f"EMP-2026-{str(i).zfill(3)}",
            aadhaar_number=f"{random.randint(1000, 9999)} {random.randint(1000, 9999)} {random.randint(1000, 9999)}",
            dob=f"{random.randint(1980, 2002)}-{str(random.randint(1, 12)).zfill(2)}-{str(random.randint(1, 28)).zfill(2)}",
            mobile_number=f"+91 9{random.randint(100000000, 999999999)}",
            languages_known="English, Hindi, Tamil",
            permanent_address=f"Flat {random.randint(101, 999)}, {random.choice(last_names)} Residency, Bangalore, KA",
            temporary_address=f"PG Accomodation, Sector {random.randint(1, 45)}, Bangalore, KA",
            performance_score=float(random.randint(60, 98)),
            is_absent=random.random() < 0.15 # 15% chance of being absent
        )
        db.add(emp)
    
    db.commit()
    print("Seeding complete.")
    db.close()

if __name__ == "__main__":
    seed()
