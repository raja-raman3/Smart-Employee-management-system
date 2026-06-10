"""
Comprehensive seed script for SmartHR.
Creates 10 departments, 25 skills, 50 employees, and 100+ tasks.
Run after wiping sql_app.db.
"""
import os
import sys
import random
from datetime import datetime, timedelta

# Ensure imports work from backend dir
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine
import models, auth

# -- helpers --

def rnd_date(days_from_now_min, days_from_now_max):
    delta = random.randint(days_from_now_min, days_from_now_max)
    return datetime.now() + timedelta(days=delta)

# -- master data --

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

FIRST_NAMES = ["Alice", "Bob", "Charlie", "Diana", "Ethan", "Fiona", "George", "Hannah", "Ivan", "Julia"]
LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Taylor"]

TASK_STATUSES = ["pending", "assigned", "in_progress", "completed"]

def seed_db():
    print("Seeding SmartHR database...")
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Departments
        dept_objs = {}
        for name in DEPARTMENTS:
            d = models.Department(name=name)
            db.add(d)
        db.commit()
        depts_db = db.query(models.Department).all()
        for d in depts_db:
            dept_objs[d.name] = d

        # 2. Skills
        skill_objs = {}
        for name in SKILLS:
            s = models.Skill(name=name)
            db.add(s)
        db.commit()
        skills_db = db.query(models.Skill).all()
        for s in skills_db:
            skill_objs[s.name] = s

        # 3. Employees
        employees_created = []
        for i in range(50):
            fn = random.choice(FIRST_NAMES)
            ln = random.choice(LAST_NAMES)
            full = f"{fn} {ln} {i}"
            dept_name = random.choice(DEPARTMENTS)
            dept = dept_objs[dept_name]
            email = f"{fn.lower()}.{ln.lower()}{i}@smarthr.io"

            emp = models.Employee(
                name=full,
                email=email,
                department_id=dept.id,
                performance_score=round(random.uniform(60, 95), 1),
                hours_worked_this_month=round(random.uniform(140, 180), 1),
                password_hash=auth.get_password_hash("password123"),
                resume_text=f"Experienced professional with background in {dept_name}. Skilled in {', '.join(random.sample(SKILLS, 3))}. Highly motivated and detail-oriented."
            )
            db.add(emp)
            employees_created.append((emp, dept_name))
        
        db.commit()
        emps_db = db.query(models.Employee).all()

        # 4. Employee Skills
        for emp in emps_db:
            dept_name = next(d for d, obj in dept_objs.items() if obj.id == emp.department_id)
            pool = DEPT_SKILLS.get(dept_name, SKILLS[:5])
            chosen = random.sample(pool, 2)
            for sname in chosen:
                sk = skill_objs.get(sname)
                if sk:
                    db.add(models.EmployeeSkill(employee_id=emp.id, skill_id=sk.id, proficiency_level=random.randint(3, 5)))
        
        # 5. Tasks
        for emp in emps_db:
            dept_name = next(d for d, obj in dept_objs.items() if obj.id == emp.department_id)
            templates = DEPT_TASK_TEMPLATES.get(dept_name, ["Task for {module}"])
            for _ in range(2):
                title = random.choice(templates).format(feature=random.choice(FEATURES), module=random.choice(MODULES), n=random.randint(1, 10))
                db.add(models.Task(
                    title=title,
                    description=f"Task for {emp.name}",
                    status=random.choice(TASK_STATUSES),
                    assignee_id=emp.id,
                    estimated_hours=random.uniform(2, 10)
                ))
        
        db.commit()
        print("Success: Database seeded.")

    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
