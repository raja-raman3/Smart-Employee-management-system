from sqlalchemy.orm import Session
import models
import crud
from datetime import datetime

def suggest_reallocation(db: Session, absent_employee_id: int):
    """
    Analyzes an absent employee's tasks and suggests reallocations based on
    matching skills and current workload of other employees in the same department.
    It now checks for blackout dates and strictly prioritizes department members using their level.
    """
    # Check for blackout dates first
    current_date = datetime.now()
    blackout = crud.is_blackout_date(db, current_date)
    if blackout:
        return {"error": f"Reallocation blocked: Today is a blackout date ({blackout.reason}). No tasks can be reassigned during this period."}

    absent_emp = db.query(models.Employee).filter(models.Employee.id == absent_employee_id).first()
    if not absent_emp:
        return {"error": "Employee not found"}
        
    # Get all pending tasks assigned to the absent employee
    pending_tasks = db.query(models.Task).filter(
        models.Task.assignee_id == absent_employee_id,
        models.Task.status == "pending"
    ).all()
    
    if not pending_tasks:
        return {"message": f"No pending tasks found for {absent_emp.name}."}
        
    # Get all other available employees in the same department
    available_employees = db.query(models.Employee).filter(
        models.Employee.department_id == absent_emp.department_id,
        models.Employee.id != absent_employee_id,
        models.Employee.is_absent == False
    ).all()
    
    if not available_employees:
        return {"error": "No available employees in this department to reallocate to."}
        
    proposals = []
    
    for task in pending_tasks:
        best_candidate = None
        best_score = -1
        
        for emp in available_employees:
            # Base score
            score = 0
            
            # 1. Skill Match: Give points if they have the skill, take points if they don't
            if task.required_skill_id:
                emp_skill = next((s for s in emp.skills if s.skill_id == task.required_skill_id), None)
                if emp_skill:
                    # More proficiency = more points. Also multiply by their seniority level
                    score += (emp_skill.proficiency_level * 10) * (emp.level if hasattr(emp, 'level') else 1)
                else:
                    # Warning: This person doesn't know the skill!
                    score -= 50
                    
            # 2. Workload: Don't overwhelm people who are already busy
            existing_tasks = db.query(models.Task).filter(
                models.Task.assignee_id == emp.id,
                models.Task.status == "pending"
            ).all()
            
            total_existing_hours = sum([t.estimated_hours for t in existing_tasks])
            # The more hours they have, the lower their score
            score -= (total_existing_hours * 2)

            # 3. Teammate/Level Focus: Prefer people in the same department (already filtered)
            # Add base points for seniority to ensure skilled teammates take priority if available
            score += ((emp.level if hasattr(emp, 'level') else 1) * 5)
            
            if score > best_score:
                best_score = score
                best_candidate = emp
                
        if best_candidate:
            proposals.append({
                "task_id": task.id,
                "task_title": task.title,
                "proposed_assignee_id": best_candidate.id,
                "proposed_assignee_name": best_candidate.name,
                "match_score": best_score,
                "reasoning": f"Score {best_score} based on skill match and current workload of {sum([t.estimated_hours for t in best_candidate.tasks if t.status == 'pending'])} hours."
            })
        else:
            proposals.append({
                "task_id": task.id,
                "task_title": task.title,
                "error": "Could not score any valid candidates for reallocation."
            })

    return {
        "absent_employee": absent_emp.name,
        "department": absent_emp.department.name,
        "tasks_to_reallocate": len(pending_tasks),
        "proposals": proposals
    }

def predict_performance(db: Session, employee_id: int):
    """
    Predicts an employee's future performance, promotion chance, and risk of leaving.
    Mock implementation representing actual ML models (Logistic Regression/Random Forest).
    """
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        return {"error": "Employee not found"}
        
    predicted_status = "High Performer" if emp.performance_score >= 80 else "Needs Improvement" if emp.performance_score < 60 else "Steady"
    
    recommendation = "Continue current development plan."
    if emp.promotion_chance > 70:
        recommendation = "Prime candidate for promotion. Assign leadership tasks."
    elif emp.risk_of_leaving > 70:
        recommendation = "High flight risk. Schedule a 1-on-1 immediately to discuss career goals and satisfaction."
    elif emp.stress_level > 80:
        recommendation = "High stress detected. Recommend time off or workload rebalancing."

    return {
        "employee_id": emp.id,
        "name": emp.name,
        "performance_score": emp.performance_score,
        "productivity_trend": emp.productivity_trend,
        "promotion_chance": emp.promotion_chance,
        "risk_of_leaving": emp.risk_of_leaving,
        "stress_level": emp.stress_level,
        "job_satisfaction": emp.job_satisfaction,
        "predicted_status": predicted_status,
        "recommendation": recommendation
    }

def generate_auto_report(db: Session):
    """
    Generates an AI-written summary of company health based on employee metrics.
    """
    employees = db.query(models.Employee).filter(models.Employee.is_absent == False).all()
    if not employees:
        return {"report": "Not enough data to generate report."}
        
    avg_performance = sum([e.performance_score for e in employees]) / len(employees)
    high_risk_count = len([e for e in employees if e.risk_of_leaving > 75])
    top_performers = len([e for e in employees if e.performance_score > 85])
    
    report_text = f"Company Health Overview: The average performance score across the active workforce is {avg_performance:.1f}/100. "
    report_text += f"We currently have {top_performers} top-performing individuals who are driving significant impact. "
    
    if high_risk_count > 0:
        report_text += f"ATTENTION: {high_risk_count} employees are showing a high risk of leaving (>75%). Immediate retention strategies and 1-on-1s are recommended for these individuals."
    else:
        report_text += "Retention metrics look stable with no high-risk employees identified."
        
    return {
        "summary": report_text, 
        "avg_performance": round(avg_performance, 1), 
        "high_risk_count": high_risk_count, 
        "top_performers": top_performers
    }

def analyze_resume(db: Session, employee_id: int):
    """
    Analyzes an employee's mock resume_text and compares it to their current role and skills.
    Extracts existing skills and identifies missing skills/opportunities for growth.
    """
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        return {"error": "Employee not found"}
        
    if not emp.resume_text:
        return {
            "employee_name": emp.name,
            "resume_snippet": "No resume content available in database.",
            "current_skills": [s.skill.name for s in emp.skills],
            "extracted_skills": [],
            "missing_recommended_skills": [],
            "ai_insights": "No resume data available to analyze. To see AI-driven skill extraction and gap analysis, please ensure a resume is uploaded/provided for this employee.",
            "is_missing_resume": True
        }
        
    # Mock NLP extraction logic 
    import re
    # Current predefined skills pool
    all_skills = [
        "Python", "JavaScript", "TypeScript", "React", "Next.js",
        "FastAPI", "Node.js", "SQL", "PostgreSQL", "MongoDB",
        "Docker", "Kubernetes", "AWS", "GCP", "Figma",
        "Data Analysis", "Machine Learning", "Tableau", "Excel", "Communication",
        "Project Management", "Agile", "SEO", "Content Writing", "Copywriting",
    ]
    
    # Extract skills mentioned in the resume text
    extracted_skills = []
    for skill in all_skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', emp.resume_text, re.IGNORECASE):
            extracted_skills.append(skill)
            
    # Existing encoded skills in database
    db_skills = [s.skill.name for s in emp.skills]
    
    # Identify gaps or newly discovered skills
    newly_discovered = list(set(extracted_skills) - set(db_skills))
    
    # Find skills that might be beneficial for their department but are missing
    from seed import DEPT_SKILLS
    dept_target_skills = DEPT_SKILLS.get(emp.department.name, [])
    missing_skills = list(set(dept_target_skills) - set(db_skills) - set(extracted_skills))
    
    # Mock AI insights
    insights = f"Analyzed resume text ({len(emp.resume_text.split())} words). "
    if newly_discovered:
        insights += f"Discovered undeclared skills from resume: {', '.join(newly_discovered)}. "
    if missing_skills:
        temp_list = missing_skills[:3]
        insights += f"Recommended training areas for {emp.department.name} role: {', '.join(temp_list)}."
        
    return {
        "employee_name": emp.name,
        "resume_snippet": emp.resume_text[:150] + "..." if len(emp.resume_text) > 150 else emp.resume_text,
        "current_skills": db_skills,
        "extracted_skills": extracted_skills,
        "missing_recommended_skills": missing_skills[:5],
        "ai_insights": insights
    }

def get_burnout_risk(db: Session, employee_id: int):
    """
    Analyzes burnout risk based on hours worked, stress level, and task load.
    """
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        return {"error": "Employee not found"}
    
    # Calculate risk: 50% from hours, 40% from stress, 10% from task load
    base_risk = (emp.hours_worked_this_month / 200) * 50 
    stress_impact = (emp.stress_level / 100) * 40 
    task_count = len([t for t in emp.tasks if t.status != "completed"])
    task_impact = min(task_count * 2, 10) 
    
    total_risk = min(base_risk + stress_impact + task_impact, 100)
    
    status = "Healthy"
    if total_risk > 75: status = "Critical"
    elif total_risk > 50: status = "Warning"
    
    return {
        "employee_id": emp.id,
        "name": emp.name,
        "burnout_score": round(total_risk, 1),
        "status": status,
        "metrics": {
            "hours": emp.hours_worked_this_month,
            "stress": emp.stress_level,
            "pending_tasks": task_count
        },
        "recommendation": "Urgent intervention required" if status == "Critical" else "Monitor workload" if status == "Warning" else "Maintain current pace"
    }

def get_salary_insights(db: Session, employee_id: int):
    """
    Compares employee salary with market averages and performance.
    """
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp:
        return {"error": "Employee not found"}
    
    market_ratio = emp.base_salary / emp.market_avg_salary if emp.market_avg_salary > 0 else 1
    performance_factor = emp.performance_score / 100
    
    suggested_bonus = 0
    if performance_factor > 0.85:
        suggested_bonus = emp.base_salary * 0.15
    elif performance_factor > 0.7:
        suggested_bonus = emp.base_salary * 0.05
        
    is_underpaid = market_ratio < 0.9 and performance_factor > 0.7
    
    return {
        "employee_id": emp.id,
        "name": emp.name,
        "current_salary": emp.base_salary,
        "market_avg": emp.market_avg_salary,
        "market_ratio": round(market_ratio, 2),
        "performance_score": emp.performance_score,
        "suggested_bonus": round(suggested_bonus, 2),
        "is_underpaid": is_underpaid,
        "recommendation": "Correction needed to prevent attrition" if is_underpaid else "Highly competitive" if market_ratio > 1.1 else "Market aligned"
    }

def get_learning_recommendations(db: Session, employee_id: int):
    """
    Generates a personalized learning path based on skill gaps.
    """
    # Reuse resume analysis logic for skill gaps
    resume_res = analyze_resume(db, employee_id)
    
    # If resume is missing, we still want to provide some recommendations based on department
    if resume_res.get("is_missing_resume"):
        from seed import DEPT_SKILLS
        emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
        dept_target_skills = DEPT_SKILLS.get(emp.department.name, [])
        db_skills = [s.skill.name for s in emp.skills]
        missing = list(set(dept_target_skills) - set(db_skills))
        
        # Build fallback response
        recommendations = []
        for skill in missing[:3]:
            recommendations.append({
                "skill": skill,
                "courses": [f"Introduction to {skill}", f"{skill} for Professionals"]
            })
        return {
            "employee_name": emp.name,
            "learning_path": recommendations,
            "summary": f"Using departmental defaults as no resume data is available for {emp.name}."
        }
        
    if "error" in resume_res: return resume_res
    
    missing = resume_res.get("missing_recommended_skills", [])
    
    # Mock course mapping
    course_database = {
        "Python": ["Advanced Python Patterns", "FastAPI Mastery"],
        "React": ["React Server Components", "Modern State Management"],
        "TypeScript": ["TypeScript Type Safety", "Building Scalable Apps"],
        "Machine Learning": ["Neural Networks 101", "Large Language Model Ops"],
        "Project Management": ["Agile Leadership", "Strategic Planning"],
        "AWS": ["Cloud Practitioner", "Solutions Architect Associate"]
    }
    
    recommendations = []
    for skill in missing:
        courses = course_database.get(skill, [f"Introduction to {skill}", f"{skill} for Professionals"])
        recommendations.append({
            "skill": skill,
            "courses": courses
        })
        
    return {
        "employee_name": resume_res["employee_name"],
        "learning_path": recommendations[:3], # Top 3 priority
        "summary": f"Focusing on {len(missing)} identified growth areas."
    }

def get_mentor_match(db: Session, employee_id: int):
    """
    Matches employees with mentors based on skill synergy.
    """
    emp = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not emp: return {"error": "Employee not found"}
    
    emp_skills = set(s.skill.name for s in emp.skills)
    
    # Find potential mentors (is_mentor=True) in the same or related departments
    mentors = db.query(models.Employee).filter(
        models.Employee.is_mentor == True,
        models.Employee.id != employee_id
    ).all()
    
    matches = []
    for mentor in mentors:
        mentor_skills = set(s.skill.name for s in mentor.skills)
        overlap = mentor_skills - emp_skills # Skills mentor has that mentee doesn't
        shared = mentor_skills & emp_skills # Skills they both have (for rapport)
        
        score = len(overlap) * 10 + len(shared) * 5
        
        if score > 0:
            matches.append({
                "mentor_id": mentor.id,
                "mentor_name": mentor.name,
                "compatibility_score": score,
                "skills_to_learn": list(overlap)[:3],
                "common_ground": list(shared)[:2]
            })
            
    matches.sort(key=lambda x: x["compatibility_score"], reverse=True)
    
    return {
        "mentee_name": emp.name,
        "matches": matches[:3]
    }


