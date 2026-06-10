from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from database import SessionLocal, engine, get_db
import models, schemas, crud, ai_engine, auth
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import timedelta
from fastapi.staticfiles import StaticFiles
import os
import shutil

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart HR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Static Files for Profile Photos ---
UPLOAD_DIR = "uploads/profile_photos"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


# --- Auth ---
@app.post("/login", response_model=schemas.Token, tags=["Auth"])
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Universal Login check
    if form_data.username == "admin@smarthr.io" and form_data.password == "password123":
        # Map to a system account or the first user
        user = crud.get_employees(db, skip=0, limit=1)[0]
    else:
        user = crud.get_employee_by_email(db, email=form_data.username)
        if not user or not auth.verify_password(form_data.password, user.password_hash):
            raise HTTPException(
                status_code=401,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
    
    # Token logic: Use the actual email used to login if it was admin, else the user email
    sub_email = "admin@smarthr.io" if form_data.username == "admin@smarthr.io" else user.email
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": sub_email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}
    
@app.post("/forgot-password", tags=["Auth"])
async def forgot_password(email: str, db: Session = Depends(get_db)):
    """Mock forgot password endpoint."""
    user = crud.get_employee_by_email(db, email=email)
    if not user:
        # For security, don't reveal if user exists. 
        # But for this demo, we'll just handle it.
        pass
    return {"message": "If an account exists for this email, a reset link has been sent."}

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = auth.jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except auth.JWTError:
        raise credentials_exception
    if token_data.email == "admin@smarthr.io":
        # Map back to the first user if login was admin, but ensure they are treated as HR
        user = crud.get_employees(db, skip=0, limit=1)[0]
        user.is_hr = True
        return user

    user = crud.get_employee_by_email(db, email=token_data.email)
    if user is None:
        raise credentials_exception
    return user

@app.post("/change-password", tags=["Auth"])
async def change_password(data: schemas.PasswordUpdate, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Change current user's password."""
    crud.update_employee_password(db, current_user.id, data.new_password)
    return {"message": "Password updated successfully."}


# --- Departments ---
@app.get("/departments/", tags=["Departments"])
def read_departments(db: Session = Depends(get_db)):
    return db.query(models.Department).all()

# --- Employees ---
@app.get("/employees/", response_model=List[schemas.EmployeeConfig], tags=["Employees"])
def read_employees(skip: int = 0, limit: int = 500, db: Session = Depends(get_db)):
    return crud.get_employees(db, skip=skip, limit=limit)

@app.post("/employees/", response_model=schemas.EmployeeConfig, tags=["Employees"])
def create_employee(employee: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    db_user = crud.get_employee_by_email(db, email=employee.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_employee(db=db, employee=employee)

@app.put("/employees/{employee_id}", response_model=schemas.EmployeeConfig, tags=["Employees"])
def update_employee(employee_id: int, employee: schemas.EmployeeBase, db: Session = Depends(get_db)):
    db_emp = crud.update_employee(db, employee_id, employee)
    if not db_emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    return db_emp

@app.delete("/employees/{employee_id}", tags=["Employees"])
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    success = crud.delete_employee(db, employee_id)
    if not success:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"message": "Employee deleted"}

@app.get("/profile", response_model=schemas.EmployeeConfig, tags=["Auth"])
def get_user_profile(current_user: models.Employee = Depends(get_current_user)):
    return current_user

@app.get("/employees/{employee_id}", response_model=schemas.EmployeeConfig, tags=["Employees"])
def read_employee(employee_id: int, db: Session = Depends(get_db)):
    db_employee = crud.get_employee(db, employee_id=employee_id)
    if db_employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return db_employee

from datetime import datetime

@app.put("/employees/{employee_id}/attendance", response_model=schemas.EmployeeConfig, tags=["Attendance"])
def update_attendance(employee_id: int, attendance: schemas.AttendanceUpdate, db: Session = Depends(get_db)):
    if attendance.is_absent:
        blackout = crud.is_blackout_date(db, datetime.now())
        if blackout:
            raise HTTPException(
                status_code=400, 
                detail=f"Leave application denied: Today is marked as an important date/emergency ({blackout.reason})."
            )

    db_emp = crud.update_employee_attendance(db, employee_id, attendance.is_absent)
    if db_emp is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return db_emp

# --- Skills ---
@app.get("/skills/", tags=["Skills"])
def read_skills(db: Session = Depends(get_db)):
    return db.query(models.Skill).all()


from fastapi import UploadFile, File

@app.post("/employees/{employee_id}/upload-photo", tags=["Employees"])
async def upload_photo(employee_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    db_employee = crud.get_employee(db, employee_id=employee_id)
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    file_ext = file.filename.split(".")[-1]
    file_path = f"{UPLOAD_DIR}/{employee_id}.{file_ext}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update employee with relative path
    relative_path = f"/uploads/profile_photos/{employee_id}.{file_ext}"
    db_employee.profile_photo = relative_path
    db.commit()
    
    return {"info": f"File '{file.filename}' saved at '{file_path}'", "url": relative_path}

# --- Tasks ---
@app.post("/tasks/", response_model=schemas.TaskConfig, tags=["Tasks"])
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    return crud.create_task(db=db, task=task)

@app.get("/tasks/", response_model=List[schemas.TaskConfig], tags=["Tasks"])
def read_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_tasks(db, skip=skip, limit=limit)

@app.get("/employees/{employee_id}/tasks", response_model=List[schemas.TaskConfig], tags=["Tasks"])
def read_employee_tasks(employee_id: int, db: Session = Depends(get_db)):
    return crud.get_employee_tasks(db, employee_id=employee_id)

# --- AI Reallocation Engine ---
@app.post("/ai/reallocate/{employee_id}", tags=["AI Smart Features"])
def run_ai_reallocation(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """
    Trigger the AI engine to evaluate an absent employee's tasks and 
    propose shifting them to other capable employees.
    """
    return ai_engine.suggest_reallocation(db, employee_id)

@app.post("/ai/reallocate/request/{employee_id}", tags=["AI Smart Features"])
def request_reallocation(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """
    Creates ReallocationRequest entries for all pending tasks based on AI suggestions.
    This replaces immediate approval.
    """
    result = ai_engine.suggest_reallocation(db, employee_id)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    if "message" in result:
        return result

    created_requests = []
    for proposal in result.get("proposals", []):
        if "error" not in proposal:
            req_data = schemas.ReallocationRequestCreate(
                task_id=proposal["task_id"],
                original_assignee_id=employee_id,
                proposed_assignee_id=proposal["proposed_assignee_id"]
            )
            db_req = crud.create_reallocation_request(db, req_data)
            created_requests.append(db_req)
    
    return {"message": f"Reallocation requests submitted for {len(created_requests)} tasks. Pending teammate approval.", "count": len(created_requests)}

@app.get("/ai/reallocate/pending", response_model=List[schemas.ReallocationRequestConfig], tags=["AI Smart Features"])
def get_pending_reallocations(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """List pending reallocation requests for the current user (as teammate or HR)."""
    return crud.get_pending_reallocations(db, current_user.id)

@app.post("/ai/reallocate/action/teammate", tags=["AI Smart Features"])
def teammate_action(action: schemas.ApprovalAction, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Approve or reject a reallocation request by a teammate."""
    results = []
    for req_id in action.request_ids:
        # Security check: Ensure current_user is the proposed_assignee
        req = db.query(models.ReallocationRequest).filter(models.ReallocationRequest.id == req_id).first()
        if not req or req.proposed_assignee_id != current_user.id:
            continue
            
        new_status = "pending_hr" if action.action == "approve" else "rejected"
        db_req = crud.update_reallocation_status(db, req_id, new_status)
        results.append(db_req)
    return {"message": f"Teammate {action.action} complete.", "count": len(results)}

@app.post("/ai/reallocate/action/hr", tags=["AI Smart Features"])
def hr_action(action: schemas.ApprovalAction, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Approve or reject a reallocation request by HR."""
    if not current_user.is_hr:
        # Fallback to the old admin email check if is_hr isn't set
        if current_user.email != "admin@smarthr.io":
            raise HTTPException(status_code=403, detail="Only HR can perform this action")
            
    results = []
    for req_id in action.request_ids:
        new_status = "approved" if action.action == "approve" else "rejected"
        db_req = crud.update_reallocation_status(db, req_id, new_status)
        results.append(db_req)
    return {"message": f"HR {action.action} complete.", "count": len(results)}

# --- Leave Applications ---
@app.post("/leaves/apply", response_model=schemas.LeaveApplicationConfig, tags=["Leaves"])
def apply_for_leave(leave: schemas.LeaveApplicationCreate, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Employee submits a formal leave request and selects a coworker for task allocation."""
    return crud.create_leave_application(db, leave, current_user.id)

@app.get("/leaves/my-requests", response_model=List[schemas.LeaveApplicationConfig], tags=["Leaves"])
def get_my_leaves(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get all leave requests submitted by the current user."""
    return crud.get_my_leave_requests(db, current_user.id)

def _enrich_leave(leave, db):
    """Add employee name fields to a leave application dict."""
    d = {
        "id": leave.id,
        "employee_id": leave.employee_id,
        "start_date": leave.start_date,
        "end_date": leave.end_date,
        "reason": leave.reason,
        "allocated_employee_id": leave.allocated_employee_id,
        "status": leave.status,
        "hr_feedback": leave.hr_feedback,
        "teammate_feedback": leave.teammate_feedback,
        "created_at": leave.created_at,
    }
    emp = crud.get_employee(db, leave.employee_id)
    allocated = crud.get_employee(db, leave.allocated_employee_id)
    d["employee_name"] = emp.name if emp else f"EMP-{leave.employee_id}"
    d["employee_email"] = emp.email if emp else ""
    d["allocated_employee_name"] = allocated.name if allocated else f"EMP-{leave.allocated_employee_id}"
    d["allocated_employee_email"] = allocated.email if allocated else ""
    return d

@app.get("/leaves/pending", tags=["Leaves"])
def get_pending_leaves(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """List all pending leave applications (combined for current user and HR)."""
    leaves = crud.get_pending_leaves(db, current_user.id)
    return [_enrich_leave(l, db) for l in leaves]

@app.get("/leaves/pending/colleague", tags=["Leaves"])
def get_colleague_pending_leaves(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Pending leave requests directed to the current user as the task delegate (pending_teammate)."""
    leaves = db.query(models.LeaveApplication).filter(
        models.LeaveApplication.allocated_employee_id == current_user.id,
        models.LeaveApplication.status == "pending_teammate"
    ).all()
    return [_enrich_leave(l, db) for l in leaves]

@app.get("/leaves/pending/hr", tags=["Leaves"])
def get_hr_pending_leaves(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Pending leave requests awaiting HR authorization (pending_hr). HR-only view."""
    if not current_user.is_hr and current_user.email != "admin@smarthr.io":
        raise HTTPException(status_code=403, detail="Only HR can view this queue")
    leaves = db.query(models.LeaveApplication).filter(
        models.LeaveApplication.status == "pending_hr"
    ).all()
    return [_enrich_leave(l, db) for l in leaves]

@app.post("/leaves/action/teammate", tags=["Leaves"])
def leave_teammate_action(action: schemas.TeammateAction, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Teammate approves, rejects, or reallocates the task delegation."""
    results = []
    for req_id in action.request_ids:
        # Verify
        req = db.query(models.LeaveApplication).filter(models.LeaveApplication.id == req_id).first()
        if not req or req.allocated_employee_id != current_user.id or req.status != "pending_teammate":
            continue
            
        if action.action == "approve":
            new_status = "pending_hr"
        elif action.action == "reallocate":
            new_status = "pending_teammate"
        else:
            new_status = "rejected"

        db_req = crud.update_leave_status(
            db, req_id, new_status, 
            teammate_feedback=action.feedback, 
            reallocate_to_id=action.reallocate_to_id
        )
        results.append(db_req)
    return {"message": f"Teammate {action.action} complete.", "count": len(results)}

class HRAction(schemas.ApprovalAction):
    feedback: Optional[str] = None  # To hold alert message on rejection

@app.post("/leaves/action/hr", tags=["Leaves"])
def leave_hr_action(action: HRAction, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """HR finalizes approval or rejects with an alert message."""
    if not current_user.is_hr and current_user.email != "admin@smarthr.io":
        raise HTTPException(status_code=403, detail="Only HR can perform this action")
        
    results = []
    for req_id in action.request_ids:
        new_status = "approved" if action.action == "approve" else "rejected"
        db_req = crud.update_leave_status(db, req_id, new_status, hr_feedback=action.feedback if new_status == "rejected" else None)
        results.append(db_req)
    return {"message": f"HR {action.action} complete.", "count": len(results)}

# --- Blackout Dates ---
@app.get("/blackout-dates/", response_model=List[schemas.BlackoutDateConfig], tags=["Blackout Dates"])
def read_blackout_dates(db: Session = Depends(get_db)):
    return crud.get_blackout_dates(db)

# --- Attendance ---
@app.post("/attendance/mark", tags=["Attendance"])
def mark_attendance(record: schemas.AttendanceRecordBase, date: Optional[datetime] = None, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """HR marks an employee's attendance, optionally for a specific date."""
    if not current_user.is_hr and current_user.email != "admin@smarthr.io":
        raise HTTPException(status_code=403, detail="Only HR can mark attendance")
    return crud.create_attendance_record(db, record.employee_id, record.status, current_user.id, input_date=date)

@app.get("/attendance/my", response_model=List[schemas.AttendanceRecordConfig], tags=["Attendance"])
def get_my_attendance(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Employee gets their own attendance history."""
    return crud.get_employee_attendance(db, current_user.id)

# --- Leave Cancellation ---
@app.post("/leaves/{leave_id}/cancel", tags=["Leaves"])
def cancel_leave(leave_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Employee cancels their own pending leave request."""
    leave = db.query(models.LeaveApplication).filter(models.LeaveApplication.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Leave request not found")
    if leave.employee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to cancel this request")
    if leave.status not in ["pending_teammate", "pending_hr"]:
        raise HTTPException(status_code=400, detail="Only pending requests can be cancelled")
    
    leave.status = "cancelled"
    db.commit()
    return {"message": "Leave request cancelled successfully"}

# --- Feedback ---
@app.post("/feedback", response_model=schemas.FeedbackConfig, tags=["Feedback"])
def submit_feedback(fb: schemas.FeedbackCreate, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    return crud.create_feedback(db, current_user.id, fb)

@app.get("/feedback", response_model=List[schemas.FeedbackConfig], tags=["Feedback"])
def read_feedbacks(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    if current_user.is_hr or current_user.email == "admin@smarthr.io":
        return crud.get_feedbacks(db)
    return crud.get_feedbacks(db, employee_id=current_user.id)

@app.post("/blackout-dates/", response_model=schemas.BlackoutDateConfig, tags=["Blackout Dates"])
def create_blackout_date(blackout: schemas.BlackoutDateCreate, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    if not current_user.is_hr and current_user.email != "admin@smarthr.io":
        raise HTTPException(status_code=403, detail="Only HR/Admin can create blackout dates")
    return crud.create_blackout_date(db, blackout)

# --- AI Predictions & Reports ---
@app.get("/ai/performance/{employee_id}", tags=["AI Smart Features"])
def get_performance_prediction(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get AI prediction on employee performance and retention."""
    result = ai_engine.predict_performance(db, employee_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/ai/reports/company", tags=["AI Smart Features"])
def get_company_report(db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Generate an AI text report on overall company health."""
    return ai_engine.generate_auto_report(db)

@app.get("/ai/resume/{employee_id}", tags=["AI Smart Features"])
def analyze_employee_resume(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Analyze an employee's mock resume and suggest skills/training."""
    result = ai_engine.analyze_resume(db, employee_id)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/ai/burnout/{employee_id}", tags=["AI Smart Features"])
def get_burnout_risk(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get AI burnout risk assessment."""
    return ai_engine.get_burnout_risk(db, employee_id)

@app.get("/ai/salary/{employee_id}", tags=["AI Smart Features"])
def get_salary_insights(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get AI salary and market alignment insights."""
    return ai_engine.get_salary_insights(db, employee_id)

@app.get("/ai/learning/{employee_id}", tags=["AI Smart Features"])
def get_learning_path(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get personalized AI learning recommendations."""
    return ai_engine.get_learning_recommendations(db, employee_id)

@app.get("/ai/mentors/{employee_id}", tags=["AI Smart Features"])
def get_mentor_matches(employee_id: int, db: Session = Depends(get_db), current_user: models.Employee = Depends(get_current_user)):
    """Get AI mentor matching suggestions."""
    return ai_engine.get_mentor_match(db, employee_id)

