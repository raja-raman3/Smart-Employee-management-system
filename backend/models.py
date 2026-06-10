from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class Employee(Base):
    __tablename__ = 'employees'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    department_id = Column(Integer, ForeignKey('departments.id'))
    is_absent = Column(Boolean, default=False)
    
    # AI & ML Features
    performance_score = Column(Float, default=80.0)
    productivity_trend = Column(Float, default=0.0) # e.g. +5% or -2%
    promotion_chance = Column(Float, default=50.0)
    risk_of_leaving = Column(Float, default=20.0)
    resume_text = Column(String, nullable=True)
    stress_level = Column(Float, default=30.0)
    job_satisfaction = Column(Float, default=80.0)
    face_encoding = Column(String, nullable=True) # Serialized embedding or relative path
    password_hash = Column(String, nullable=True) # For auth
    
    # Phase 2 Features
    base_salary = Column(Float, default=50000.0)
    market_avg_salary = Column(Float, default=55000.0)
    hours_worked_this_month = Column(Float, default=160.0)
    is_mentor = Column(Boolean, default=False)
    is_hr = Column(Boolean, default=False)
    level = Column(Integer, default=1) # 1: Junior, 2: Mid, 3: Senior, 4: Lead, 5: Manager
    mentor_id = Column(Integer, ForeignKey('employees.id'), nullable=True)
    learning_path = Column(String, nullable=True) # JSON string of recommended courses
    last_promotion_date = Column(DateTime, default=datetime.now())

    # Deep Profile Fields
    employee_id_str = Column(String, nullable=True, unique=True)
    aadhaar_number = Column(String, nullable=True)
    dob = Column(String, nullable=True)
    mobile_number = Column(String, nullable=True)
    languages_known = Column(String, nullable=True) # Comma separated
    permanent_address = Column(String, nullable=True)
    temporary_address = Column(String, nullable=True)
    profile_photo = Column(String, nullable=True) # Path or URL

    
    
    department = relationship("Department", back_populates="employees")
    skills = relationship("EmployeeSkill", back_populates="employee")
    tasks = relationship("Task", back_populates="assignee")

class Department(Base):
    __tablename__ = 'departments'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    
    employees = relationship("Employee", back_populates="department")

class Skill(Base):
    __tablename__ = 'skills'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)

class EmployeeSkill(Base):
    __tablename__ = 'employee_skills'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    skill_id = Column(Integer, ForeignKey('skills.id'))
    proficiency_level = Column(Integer, default=1)  # 1 to 5 scale
    
    employee = relationship("Employee", back_populates="skills")
    skill = relationship("Skill")

class Task(Base):
    __tablename__ = 'tasks'
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    status = Column(String, default="pending") # pending, assigned, in_progress, completed
    assignee_id = Column(Integer, ForeignKey('employees.id'), nullable=True)
    required_skill_id = Column(Integer, ForeignKey('skills.id'), nullable=True)
    estimated_hours = Column(Float, default=1.0)
    due_date = Column(DateTime, nullable=True)
    
    assignee = relationship("Employee", back_populates="tasks")
    required_skill = relationship("Skill")

class ReallocationRequest(Base):
    __tablename__ = 'reallocation_requests'
    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey('tasks.id'))
    original_assignee_id = Column(Integer, ForeignKey('employees.id'))
    proposed_assignee_id = Column(Integer, ForeignKey('employees.id'))
    status = Column(String, default="pending_teammate") # pending_teammate, pending_hr, approved, rejected
    created_at = Column(DateTime, default=datetime.now)
    
    task = relationship("Task")
    original_assignee = relationship("Employee", foreign_keys=[original_assignee_id])
    proposed_assignee = relationship("Employee", foreign_keys=[proposed_assignee_id])

class LeaveApplication(Base):
    __tablename__ = 'leave_applications'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    reason = Column(String, nullable=False)
    allocated_employee_id = Column(Integer, ForeignKey('employees.id'))
    status = Column(String, default="pending_teammate") # pending_teammate, pending_hr, approved, rejected
    hr_feedback = Column(String, nullable=True)
    teammate_feedback = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    employee = relationship("Employee", foreign_keys=[employee_id])
    allocated_employee = relationship("Employee", foreign_keys=[allocated_employee_id])


class BlackoutDate(Base):
    __tablename__ = 'blackout_dates'
    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, unique=True, index=True)
    reason = Column(String)
    is_emergency = Column(Boolean, default=False)

class AttendanceRecord(Base):
    __tablename__ = 'attendance_records'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    date = Column(DateTime, default=datetime.now)
    status = Column(String) # present, absent
    marked_by_id = Column(Integer, ForeignKey('employees.id'))

    employee = relationship("Employee", foreign_keys=[employee_id])
    marked_by = relationship("Employee", foreign_keys=[marked_by_id])

class Feedback(Base):
    __tablename__ = 'feedback'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    content = Column(String)
    category = Column(String, default="General") # General, Culture, Management, Facilities
    created_at = Column(DateTime, default=datetime.now)

    employee = relationship("Employee")
