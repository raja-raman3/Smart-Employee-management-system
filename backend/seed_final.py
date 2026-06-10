import os
import sys
import random
from datetime import datetime, timedelta

# Ensure imports work from backend dir
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine
import models, auth

def rnd_date(days_from_now_min, days_from_now_max):
    delta = random.randint(days_from_now_min, days_from_now_max)
    return datetime.now() + timedelta(days=delta)

DEPARTMENTS = [
    "Engineering", "Product", "Design", "Marketing",
    "Sales", "Finance", "HR", "Data Science",
    "DevOps", "Customer Success",
]

SKILLS = [
    "Python", "JavaScript", "TypeScript", "React", "Next.js",
    "FastAPI", "Node.js", "SQL", "PostgreSQL", "MongoDB",
    "Docker", "Kubernetes", "AWS", "GCP", "Figma",
    "Data Analysis", "Machine Learning", "Tableau", "Excel", "Communication",
    "Project Management", "Agile", "SEO", "Content Writing", "Copywriting",
]

DEPT_SKILLS = {
    "Engineering":      ["Python", "JavaScript", "TypeScript", "FastAPI", "SQL", "Docker", "Kubernetes"],
    "Product":          ["Project Management", "Agile", "Communication", "SQL", "Figma"],
    "Design":           ["Figma", "Communication", "JavaScript", "React"],
    "Marketing":        ["SEO", "Content Writing", "Copywriting", "Communication", "Tableau"],
    "Sales":            ["Communication", "Excel", "Copywriting", "Project Management"],
    "Finance":          ["Excel", "SQL", "Data Analysis", "Communication"],
    "HR":               ["Communication", "Excel", "Project Management", "Agile"],
    "Data Science":     ["Python", "Machine Learning", "SQL", "Data Analysis", "Tableau", "GCP", "AWS"],
    "DevOps":           ["Docker", "Kubernetes", "AWS", "GCP", "Python", "SQL"],
    "Customer Success": ["Communication", "Excel", "Project Management", "Copywriting"],
}

DEPT_TASK_TEMPLATES = {
    "Engineering":      ["Implement {feature} API", "Fix bug in {module}", "Write unit tests for {module}", "Code review for PR #{n}", "Refactor {module} module", "Deploy {feature} to staging"],
    "Product":          ["Write PRD for {feature}", "Conduct user research on {module}", "Create roadmap for Q{n}", "Prioritize backlog sprint #{n}", "Stakeholder sync for {feature}"],
    "Design":           ["Design {feature} UI", "Create wireframes for {module}", "Update design system tokens", "Run usability test on {feature}", "Prototype {module} flow"],
    "Marketing":        ["Write blog post on {feature}", "Launch {feature} campaign", "SEO audit for {module}", "Draft email newsletter #{n}", "Create social media calendar"],
    "Sales":            ["Follow up with lead #{n}", "Prepare pitch deck for {feature}", "Update CRM records", "Conduct demo for prospect #{n}", "Negotiate contract for {module}"],
    "Finance":          ["Reconcile Q{n} accounts", "Prepare budget report for {module}", "Process invoices batch #{n}", "Monthly payroll review", "Audit expense reports"],
    "HR":               ["Conduct interview for {feature} role", "Onboard employee #{n}", "Update {module} policy", "Run performance reviews", "Organise team event"],
    "Data Science":     ["Train {module} ML model", "EDA on {feature} dataset", "Build {feature} dashboard", "Data pipeline for {module}", "Present findings on {feature}"],
    "DevOps":           ["Migrate {module} to Kubernetes", "Set up CI/CD for {feature}", "Monitor infrastructure #{n}", "Optimise {module} pipeline", "Rotate SSL certs"],
    "Customer Success": ["Onboard client #{n}", "Resolve escalation for {module}", "Write knowledge base article on {feature}", "Conduct QBR for client #{n}", "NPS survey follow-up"],
}

FEATURES = ["Auth", "Billing", "Dashboard", "Analytics", "Notifications", "Search", "Reports", "Export",
            "Import", "Integrations", "Mobile App", "API Gateway", "Admin Panel", "Webhooks", "Chat"]
MODULES  = ["User", "Order", "Payment", "Product", "Session", "Inventory", "Cache", "Queue",
            "Logging", "Security", "Profile", "Settings", "Feedback", "Audit", "Metrics"]

FIRST_NAMES = ["Arjun", "Aditya", "Vijay", "Rahul", "Karthik", "Sanjay", "Vikram", "Amit", "Rohan", "Karan",
               "Deepa", "Priya", "Meera", "Lakshmi", "Sneha", "Ananya", "Pooja", "Tanvi", "Ishani", "Sita"]
LAST_NAMES = ["Sharma", "Verma", "Iyer", "Nair", "Patel", "Reddy", "Gupta", "Singh", "Das", "Joshi"]

def generate_resume(name, dept, skills):
    return f"""
EXPERIENCE PROFILE: {name}
Department: {dept}

Professional Summary:
A dedicated professional with extensive experience in {dept} domains. Proven track record of delivering high-quality results in dynamic environments. Specializing in {', '.join(skills[:3])}.

Core Competencies:
- Technical Proficiency in {', '.join(skills)}
- Strategic Planning & Execution
- Team Collaboration & Leadership
- Process Optimization

Education:
Master of Technology / MBA, Indian Institute of Technology / IIM
Bachelor's Degree in Science/Engineering

Certifications:
- Certified {random.choice(skills)} Professional
- Advanced Management Program
    """

def seed_final():
    print("Initiating Final Data Seeding Protocol...")
    
    # Wipe existing data for clean state
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # 1. Departments
        print("Creating Departments...")
        dept_objs = {}
        for dname in DEPARTMENTS:
            dept = models.Department(name=dname)
            db.add(dept)
        db.commit()
        for d in db.query(models.Department).all():
            dept_objs[d.name] = d

        # 2. Skills
        print("Initializing Skill Matrix...")
        skill_objs = {}
        for sname in SKILLS:
            skill = models.Skill(name=sname)
            db.add(skill)
        db.commit()
        for s in db.query(models.Skill).all():
            skill_objs[s.name] = s

        # 3. Employees
        print("Generating 50 Personnel Profiles...")
        employees = []
        for i in range(1, 51):
            fname = random.choice(FIRST_NAMES)
            lname = random.choice(LAST_NAMES)
            fullname = f"{fname} {lname}"
            email = f"{fname.lower()}.{lname.lower()}.{i}@smarthr.io"
            dept_name = random.choice(DEPARTMENTS)
            dept = dept_objs[dept_name]
            
            # Select skills for this employee
            pool = DEPT_SKILLS.get(dept_name, SKILLS[:5])
            chosen_skills = random.sample(pool, min(len(pool), random.randint(4, 6)))
            
            emp = models.Employee(
                name=fullname,
                email=email,
                department_id=dept.id,
                password_hash=auth.get_password_hash("password123"),
                employee_id_str=f"EMP-2026-{str(i).zfill(3)}",
                aadhaar_number=f"{random.randint(1000, 9999)} {random.randint(1000, 9999)} {random.randint(1000, 9999)}",
                dob=f"{random.randint(1980, 2002)}-{str(random.randint(1, 12)).zfill(2)}-{str(random.randint(1, 28)).zfill(2)}",
                mobile_number=f"+91 9{random.randint(100000000, 999999999)}",
                languages_known="English, Hindi, " + random.choice(["Tamil", "Marathi", "Bengali", "Gujarati"]),
                permanent_address=f"Flat {random.randint(101, 999)}, {random.choice(LAST_NAMES)} Residency, Bangalore, KA",
                temporary_address=f"PG Accomodation, Sector {random.randint(1, 45)}, Bangalore, KA",
                performance_score=float(random.randint(65, 98)),
                stress_level=float(random.randint(20, 70)),
                job_satisfaction=float(random.randint(60, 95)),
                risk_of_leaving=float(random.randint(5, 40)),
                promotion_chance=float(random.randint(10, 85)),
                base_salary=float(random.randint(45000, 115000)),
                market_avg_salary=float(random.randint(50000, 110000)),
                is_absent=random.random() < 0.1, # 10% absent
                is_mentor=(i <= 12), # First 12 are mentors
                resume_text=generate_resume(fullname, dept_name, chosen_skills)
            )
            db.add(emp)
            employees.append((emp, chosen_skills, dept_name))
        
        db.commit()
        print("Employees Saved. Assigning Skills & Tasks...")
        
        # Fresh fetch to get IDs
        emps_db = db.query(models.Employee).all()
        
        # 4. Assign Skills
        for (emp, skills, _) in employees:
            # Need to match emp object to database ref
            db_emp = next(e for e in emps_db if e.email == emp.email)
            for sname in skills:
                sk = skill_objs[sname]
                db.add(models.EmployeeSkill(
                    employee_id=db_emp.id, 
                    skill_id=sk.id, 
                    proficiency_level=random.randint(3, 5)
                ))
        
        # 5. Assign Tasks
        for db_emp in emps_db:
            dept_name = db_emp.department.name
            templates = DEPT_TASK_TEMPLATES.get(dept_name, ["Task for {module}"])
            
            # 3-4 tasks per employee
            for _ in range(random.randint(3, 4)):
                title = random.choice(templates).format(
                    feature=random.choice(FEATURES), 
                    module=random.choice(MODULES), 
                    n=random.randint(1, 100)
                )
                
                # Assign status for variety
                # Ensure at least 30% are "pending" for the reallocation flow
                status_roll = random.random()
                if status_roll < 0.4: status = "pending"
                elif status_roll < 0.7: status = "in_progress"
                elif status_roll < 0.8: status = "assigned"
                else: status = "completed"
                
                # Match required skill to task
                pool = DEPT_SKILLS.get(dept_name, SKILLS[:5])
                req_skill_name = random.choice(pool)
                req_skill = skill_objs[req_skill_name]
                
                db.add(models.Task(
                    title=title,
                    description=f"Standard operational requirement for {title}. Efficiency is mandatory.",
                    status=status,
                    assignee_id=db_emp.id,
                    required_skill_id=req_skill.id,
                    estimated_hours=float(random.randint(2, 12)),
                    due_date=rnd_date(1, 14)
                ))
        
        db.commit()
        print("Tasks Saved. Assignment complete.")
        print("Seeding Complete. 50 Personnel, 12 Mentors, 150+ Tasks deployed.")

    except Exception as e:
        db.rollback()
        print(f"Seeding Failed: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    seed_final()
