from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Skills
class SkillBase(BaseModel):
    name: str

class SkillCreate(SkillBase):
    pass

class SkillConfig(SkillBase):
    id: int
    class Config:
        from_attributes = True

# Employees
class EmployeeBase(BaseModel):
    name: str
    email: str
    department_id: int
    is_absent: bool = False
    
    # AI & ML Features
    performance_score: float = 80.0
    productivity_trend: float = 0.0
    promotion_chance: float = 50.0
    risk_of_leaving: float = 20.0
    resume_text: Optional[str] = None
    stress_level: float = 30.0
    job_satisfaction: float = 80.0
    face_encoding: Optional[str] = None
    
    # Phase 2 Features
    base_salary: float = 50000.0
    market_avg_salary: float = 55000.0
    hours_worked_this_month: float = 160.0
    is_mentor: bool = False
    is_hr: bool = False
    level: int = 1
    mentor_id: Optional[int] = None
    learning_path: Optional[str] = None

    # Deep Profile Fields
    employee_id_str: Optional[str] = None
    aadhaar_number: Optional[str] = None
    dob: Optional[str] = None
    mobile_number: Optional[str] = None
    languages_known: Optional[str] = None
    permanent_address: Optional[str] = None
    temporary_address: Optional[str] = None
    profile_photo: Optional[str] = None


class EmployeeCreate(EmployeeBase):
    password: str

class EmployeeConfig(EmployeeBase):
    id: int
    class Config:
        from_attributes = True

# Tasks
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "pending"
    assignee_id: Optional[int] = None
    required_skill_id: Optional[int] = None
    estimated_hours: float = 1.0
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskConfig(TaskBase):
    id: int
    class Config:
        from_attributes = True

class AttendanceUpdate(BaseModel):
    is_absent: bool

# Auth
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class PasswordUpdate(BaseModel):
    new_password: str

# Reallocation Requests
class ReallocationRequestBase(BaseModel):
    task_id: int
    original_assignee_id: int
    proposed_assignee_id: int
    status: str = "pending_teammate"

class ReallocationRequestCreate(ReallocationRequestBase):
    pass

class ReallocationRequestConfig(ReallocationRequestBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

# Blackout Dates
class BlackoutDateBase(BaseModel):
    date: datetime
    reason: str
    is_emergency: bool = False

class BlackoutDateCreate(BlackoutDateBase):
    pass

class BlackoutDateConfig(BlackoutDateBase):
    id: int
    class Config:
        from_attributes = True

# Leave Applications
class LeaveApplicationBase(BaseModel):
    start_date: datetime
    end_date: datetime
    reason: str
    allocated_employee_id: int

class LeaveApplicationCreate(LeaveApplicationBase):
    pass

class LeaveApplicationConfig(LeaveApplicationBase):
    id: int
    employee_id: int
    status: str
    hr_feedback: Optional[str] = None
    teammate_feedback: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Approval
class ApprovalAction(BaseModel):
    action: str # approve, reject
    request_ids: List[int]

class TeammateAction(ApprovalAction):
    feedback: Optional[str] = None
    reallocate_to_id: Optional[int] = None

# Attendance
class AttendanceRecordBase(BaseModel):
    employee_id: int
    status: str # present, absent

class AttendanceRecordCreate(AttendanceRecordBase):
    date: Optional[datetime] = None

class AttendanceRecordConfig(AttendanceRecordBase):
    id: int
    date: datetime
    marked_by_id: int
    class Config:
        from_attributes = True

# Feedback
class FeedbackBase(BaseModel):
    content: str
    category: str = "General"

class FeedbackCreate(FeedbackBase):
    pass

class FeedbackConfig(FeedbackBase):
    id: int
    employee_id: int
    created_at: datetime
    class Config:
        from_attributes = True
