from sqlalchemy.orm import Session
from sqlalchemy import func
import models, schemas
from datetime import datetime

from auth import get_password_hash

# Employees
def get_employee(db: Session, employee_id: int):
    return db.query(models.Employee).filter(models.Employee.id == employee_id).first()

def get_employee_by_email(db: Session, email: str):
    return db.query(models.Employee).filter(models.Employee.email == email).first()

def get_employees(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Employee).offset(skip).limit(limit).all()

def create_employee(db: Session, employee: schemas.EmployeeCreate):
    employee_data = employee.model_dump()
    password = employee_data.pop("password")
    db_employee = models.Employee(**employee_data, password_hash=get_password_hash(password))
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

def update_employee_attendance(db: Session, employee_id: int, is_absent: bool):
    db_emp = get_employee(db, employee_id)
    if db_emp:
        db_emp.is_absent = is_absent
        db.commit()
        db.refresh(db_emp)
    return db_emp

# Tasks
def get_tasks(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Task).offset(skip).limit(limit).all()

def create_task(db: Session, task: schemas.TaskCreate):
    db_task = models.Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def get_employee_tasks(db: Session, employee_id: int):
    return db.query(models.Task).filter(models.Task.assignee_id == employee_id).all()

def update_employee_password(db: Session, employee_id: int, new_password: str):
    db_emp = get_employee(db, employee_id)
    if db_emp:
        db_emp.password_hash = get_password_hash(new_password)
        db.commit()
        db.refresh(db_emp)
    return db_emp

def update_employee(db: Session, employee_id: int, employee: schemas.EmployeeBase):
    db_emp = get_employee(db, employee_id)
    if not db_emp:
        return None
    for key, value in employee.model_dump().items():
        setattr(db_emp, key, value)
    db.commit()
    db.refresh(db_emp)
    return db_emp

def delete_employee(db: Session, employee_id: int):
    db_emp = get_employee(db, employee_id)
    if db_emp:
        db.delete(db_emp)
        db.commit()
        return True
    return False

# Reallocation Requests
def create_reallocation_request(db: Session, request: schemas.ReallocationRequestCreate):
    db_req = models.ReallocationRequest(**request.model_dump())
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req

def get_pending_reallocations(db: Session, user_id: int):
    # Get requests where user is the proposed assignee or if user is HR
    user = get_employee(db, user_id)
    if not user: return []
    
    if user.is_hr:
        return db.query(models.ReallocationRequest).filter(models.ReallocationRequest.status == "pending_hr").all()
    else:
        return db.query(models.ReallocationRequest).filter(
            models.ReallocationRequest.proposed_assignee_id == user_id,
            models.ReallocationRequest.status == "pending_teammate"
        ).all()

def update_reallocation_status(db: Session, request_id: int, status: str):
    db_req = db.query(models.ReallocationRequest).filter(models.ReallocationRequest.id == request_id).first()
    if db_req:
        db_req.status = status
        db.commit()
        db.refresh(db_req)
        # If approved by HR, actually perform the task reassignment
        if status == "approved":
            task = db.query(models.Task).filter(models.Task.id == db_req.task_id).first()
            if task:
                task.assignee_id = db_req.proposed_assignee_id
                task.status = "assigned"
                db.commit()
    return db_req

# Leave Applications
def create_leave_application(db: Session, app_data: schemas.LeaveApplicationCreate, employee_id: int):
    db_leave = models.LeaveApplication(
        employee_id=employee_id,
        **app_data.model_dump()
    )
    db.add(db_leave)
    db.commit()
    db.refresh(db_leave)
    return db_leave

def get_my_leave_requests(db: Session, employee_id: int):
    return db.query(models.LeaveApplication).filter(models.LeaveApplication.employee_id == employee_id).order_by(models.LeaveApplication.created_at.desc()).all()

def get_pending_leaves(db: Session, user_id: int):
    user = get_employee(db, user_id)
    if not user: return []
    
    res = []
    # Teammate requests where this user is the allocated coworker
    teammate_reqs = db.query(models.LeaveApplication).filter(
        models.LeaveApplication.allocated_employee_id == user_id,
        models.LeaveApplication.status == "pending_teammate"
    ).all()
    res.extend(teammate_reqs)
    
    if user.is_hr:
        hr_reqs = db.query(models.LeaveApplication).filter(models.LeaveApplication.status == "pending_hr").all()
        res.extend(hr_reqs)
        
    return list({r.id: r for r in res}.values())

def update_leave_status(db: Session, leave_id: int, status: str, hr_feedback: str = None, teammate_feedback: str = None, reallocate_to_id: int = None):
    db_leave = db.query(models.LeaveApplication).filter(models.LeaveApplication.id == leave_id).first()
    if db_leave:
        if reallocate_to_id is not None:
            # Reallocation requested by teammate
            db_leave.allocated_employee_id = reallocate_to_id
            db_leave.status = "pending_teammate"
            db_leave.teammate_feedback = teammate_feedback
        else:
            db_leave.status = status
            if hr_feedback is not None:
                db_leave.hr_feedback = hr_feedback
            if teammate_feedback is not None:
                db_leave.teammate_feedback = teammate_feedback
            
        db.commit()
        db.refresh(db_leave)
        
        # If approved by HR, actually mark employee as absent and transfer tasks
        if status == "approved":
            # 1. Transfer pending tasks
            tasks = db.query(models.Task).filter(
                models.Task.assignee_id == db_leave.employee_id,
                models.Task.status != "completed"
            ).all()
            for task in tasks:
                task.assignee_id = db_leave.allocated_employee_id
                
            # 2. Mark employee as absent
            emp = get_employee(db, db_leave.employee_id)
            if emp:
                emp.is_absent = True
            
            db.commit()
            
    return db_leave

# Blackout Dates
def create_blackout_date(db: Session, blackout: schemas.BlackoutDateCreate):
    db_blackout = models.BlackoutDate(**blackout.model_dump())
    db.add(db_blackout)
    db.commit()
    db.refresh(db_blackout)
    return db_blackout

def get_blackout_dates(db: Session):
    return db.query(models.BlackoutDate).all()

def is_blackout_date(db: Session, date_to_check: datetime):
    from datetime import date
    target_date = date_to_check.date()
    # Check if any blackout date matches the target date (day level)
    return db.query(models.BlackoutDate).filter(
        func.date(models.BlackoutDate.date) == target_date
    ).first()

# Attendance
def create_attendance_record(db: Session, employee_id: int, status: str, marked_by_id: int, input_date: datetime = None):
    # Check if record for specified day already exists
    from datetime import date
    target_date = input_date.date() if input_date else date.today()
    existing = db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.employee_id == employee_id,
        func.date(models.AttendanceRecord.date) == target_date
    ).first()
    
    if existing:
        existing.status = status
        existing.marked_by_id = marked_by_id
        db.commit()
        db.refresh(existing)
        return existing
    
    db_attendance = models.AttendanceRecord(
        employee_id=employee_id,
        status=status,
        marked_by_id=marked_by_id,
        date=input_date if input_date else datetime.now()
    )
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance

def get_employee_attendance(db: Session, employee_id: int):
    return db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.employee_id == employee_id
    ).order_by(models.AttendanceRecord.date.desc()).all()

# Feedback
def create_feedback(db: Session, employee_id: int, feedback: schemas.FeedbackCreate):
    db_fb = models.Feedback(employee_id=employee_id, **feedback.model_dump())
    db.add(db_fb)
    db.commit()
    db.refresh(db_fb)
    return db_fb

def get_feedbacks(db: Session, employee_id: int = None):
    # If employee_id is provided, get only theirs. Otherwise get all (HR)
    query = db.query(models.Feedback)
    if employee_id:
        query = query.filter(models.Feedback.employee_id == employee_id)
    return query.order_by(models.Feedback.created_at.desc()).all()
