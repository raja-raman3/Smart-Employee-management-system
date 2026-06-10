const API_BASE = "http://127.0.0.1:8001";

export interface Department {
  id: number;
  name: string;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  department_id: number;
  is_absent: boolean;
  performance_score: number;
  hours_worked_this_month: number;
  base_salary: number;
  market_avg_salary: number;
  productivity_trend: number;
  promotion_chance: number;
  risk_of_leaving: number;
  stress_level: number;
  job_satisfaction: number;
  is_mentor: boolean;
  is_hr?: boolean;
  level?: number;
  
  // Deep Profile Fields
  employee_id_str?: string;
  aadhaar_number?: string;
  dob?: string;
  mobile_number?: string;
  languages_known?: string;
  permanent_address?: string;
  temporary_address?: string;
  profile_photo?: string;
  mentor_id?: number;
  learning_path?: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  assignee_id: number | null;
  required_skill_id: number | null;
  estimated_hours: number;
  due_date: string | null;
}

export interface ReallocationProposal {
  task_id: number;
  task_title: string;
  proposed_assignee_id?: number;
  proposed_assignee_name?: string;
  match_score?: number;
  reasoning?: string;
  error?: string;
}

export interface ReallocationResult {
  absent_employee?: string;
  department?: string;
  tasks_to_reallocate?: number;
  proposals?: ReallocationProposal[];
  message?: string;
  error?: string;
}

export interface BurnoutRisk {
  employee_id: number;
  name: string;
  burnout_score: number;
  status: "Healthy" | "Warning" | "Critical";
  metrics: {
    hours: number;
    stress: number;
    pending_tasks: number;
  };
  recommendation: string;
}

export interface SalaryInsights {
  employee_id: number;
  name: string;
  current_salary: number;
  market_avg: number;
  market_ratio: number;
  performance_score: number;
  suggested_bonus: number;
  is_underpaid: boolean;
  recommendation: string;
}

export interface LearningPath {
  employee_name: string;
  learning_path: {
    skill: string;
    courses: string[];
  }[];
  summary: string;
}

export interface MentorMatch {
  mentee_name: string;
  matches: {
    mentor_id: number;
    mentor_name: string;
    compatibility_score: number;
    skills_to_learn: string[];
    common_ground: string[];
  }[];
}

export interface PerformanceData {
  employee_id: number;
  name: string;
  performance_score: number;
  productivity_trend: number;
  promotion_chance: number;
  risk_of_leaving: number;
  stress_level: number;
  job_satisfaction: number;
  predicted_status: string;
  recommendation: string;
}

export interface CompanyReport {
  summary: string;
  avg_performance: number;
  high_risk_count: number;
  top_performers: number;
}

export interface ResumeAnalysis {
  employee_name: string;
  resume_snippet: string;
  current_skills: string[];
  extracted_skills: string[];
  missing_recommended_skills: string[];
  ai_insights: string;
  is_missing_resume?: boolean;
}

export interface ReallocationRequest {
  id: number;
  task_id: number;
  original_assignee_id: number;
  proposed_assignee_id: number;
  status: string; // pending_teammate, pending_hr, approved, rejected
  created_at: string;
  task?: Task;
  original_assignee?: Employee;
  proposed_assignee?: Employee;
}

export interface BlackoutDate {
  id: number;
  date: string;
  reason: string;
  is_emergency: boolean;
}

export interface AttendanceRecord {
  id: number;
  employee_id: number;
  date: string;
  status: string; // present, absent
  marked_by_id: number;
}

export interface Feedback {
  id: number;
  employee_id: number;
  content: string;
  category: string;
  created_at: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers: Record<string, string> = {};
  if (!(options?.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...headers,
        ...options?.headers,
      },
    });

    if (res.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Request failed" }));
      // FastAPI validation errors return detail as an array of objects
      const detail = err.detail;
      let message: string;
      if (Array.isArray(detail)) {
        message = detail.map((d: any) => d.msg || JSON.stringify(d)).join(", ");
      } else if (typeof detail === "string") {
        message = detail;
      } else if (detail) {
        message = JSON.stringify(detail);
      } else {
        message = "Request failed";
      }
      throw new Error(message);
    }
    return res.json();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Request failed";
    if (message === "Failed to fetch") {
      throw new Error("Unable to connect to the server. Please check your connection.");
    }
    throw error;
  }
}

export const api = {
  login: async (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);
    
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Login failed" }));
        throw new Error(err.detail || "Login failed");
      }
      
      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Login failed";
      if (message === "Failed to fetch") {
        throw new Error("Unable to connect to the server. Please check your connection.");
      }
      throw error;
    }
  },
  forgotPassword: async (email: string) => {
    return request<{message: string}>(`/forgot-password?email=${encodeURIComponent(email)}`, {
      method: "POST",
    });
  },
  changePassword: async (newPassword: string) => {
    return request<{message: string}>("/change-password", {
      method: "POST",
      body: JSON.stringify({ new_password: newPassword }),
    });
  },
  getDepartments: () => request<Department[]>("/departments/"),
  getEmployees: () => request<Employee[]>("/employees/"),
  getEmployee: (id: number) => request<Employee>(`/employees/${id}`),
  createEmployee: (employee: Partial<Employee> & {password?: string}) =>
    request<Employee>("/employees/", {
      method: "POST",
      body: JSON.stringify(employee),
    }),
  updateEmployee: (id: number, employee: Partial<Employee>) =>
    request<Employee>(`/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(employee),
    }),
  uploadProfilePhoto: async (employeeId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    
    return request<{info: string, url: string}>(`/employees/${employeeId}/upload-photo`, {
      method: "POST",
      body: formData,
    });
  },
  deleteEmployee: (id: number) =>
    request<{message: string}>(`/employees/${id}`, {
      method: "DELETE",
    }),
  updateAttendance: (id: number, is_absent: boolean) =>
    request<Employee>(`/employees/${id}/attendance`, {
      method: "PUT",
      body: JSON.stringify({ is_absent }),
    }),
  getTasks: () => request<Task[]>("/tasks/"),
  getEmployeeTasks: (id: number) => request<Task[]>(`/employees/${id}/tasks`),
  getProfile: () => request<Employee>("/profile"),
  getSkills: () => request<{id: number, name: string}[]>("/skills/"),
  runReallocation: (id: number) =>
    request<ReallocationResult>(`/ai/reallocate/${id}`, { method: "POST" }),
  approveReallocation: (id: number) =>
    request<ReallocationResult>(`/ai/approve/${id}`, { method: "POST" }),
  createTask: (task: Partial<Task>) =>
    request<Task>("/tasks/", {
      method: "POST",
      body: JSON.stringify(task),
    }),
  getBurnoutRisk: (id: number) => request<BurnoutRisk>(`/ai/burnout/${id}`),
  getSalaryInsights: (id: number) => request<SalaryInsights>(`/ai/salary/${id}`),
  getLearningPath: (id: number) => request<LearningPath>(`/ai/learning/${id}`),
  getMentorMatches: (id: number) => request<MentorMatch>(`/ai/mentors/${id}`),
  getPerformancePrediction: (id: number) => request<PerformanceData>(`/ai/performance/${id}`),
  getCompanyReport: () => request<CompanyReport>("/ai/reports/company"),
  analyzeResume: (id: number) => request<ResumeAnalysis>(`/ai/resume/${id}`),
  
  // New Reallocation API Flow
  requestReallocation: (id: number) => 
    request<{message: string, count: number}>(`/ai/reallocate/request/${id}`, { method: "POST" }),
  getPendingReallocations: () => 
    request<ReallocationRequest[]>("/ai/reallocate/pending"),
  teammateAction: (action: "approve" | "reject", requestIds: number[]) => 
    request<{message: string, count: number}>("/ai/reallocate/action/teammate", {
      method: "POST",
      body: JSON.stringify({ action, request_ids: requestIds })
    }),
  hrAction: (action: "approve" | "reject", requestIds: number[]) => 
    request<{message: string, count: number}>("/ai/reallocate/action/hr", {
      method: "POST",
      body: JSON.stringify({ action, request_ids: requestIds })
    }),

  // Blackout Dates API
  getBlackoutDates: () => request<BlackoutDate[]>("/blackout-dates/"),
  createBlackoutDate: (date: Partial<BlackoutDate>) => 
    request<BlackoutDate>("/blackout-dates/", {
      method: "POST",
      body: JSON.stringify(date)
    }),

  // Leave Applications API
  applyForLeave: (leave: {start_date: string, end_date: string, reason: string, allocated_employee_id: number}) =>
    request<any>("/leaves/apply", {
      method: "POST",
      body: JSON.stringify(leave)
    }),
  getMyLeaves: () => request<any[]>("/leaves/my-requests"),
  // Colleague-specific pending leaves (pending_teammate)
  getColleaguePendingLeaves: () => request<any[]>("/leaves/pending/colleague"),
  // HR-specific pending leaves (pending_hr)
  getHrPendingLeaves: () => request<any[]>("/leaves/pending/hr"),
  // Combined pending (for backwards compat)
  getPendingLeaves: () => request<any[]>("/leaves/pending"),
  leaveTeammateAction: (action: "approve" | "reject" | "reallocate", requestIds: number[], feedback?: string, reallocate_to_id?: number) =>
    request<{message: string, count: number}>("/leaves/action/teammate", {
      method: "POST",
      body: JSON.stringify({ action, request_ids: requestIds, feedback: feedback || null, reallocate_to_id: reallocate_to_id || null })
    }),
  leaveHrAction: (action: "approve" | "reject", requestIds: number[], feedback?: string) =>
    request<{message: string, count: number}>("/leaves/action/hr", {
      method: "POST",
      body: JSON.stringify({ action, request_ids: requestIds, feedback: feedback || null })
    }),
  cancelLeave: (id: number) =>
    request<{message: string}>(`/leaves/${id}/cancel`, { method: "POST" }),

  // Attendance API
  markAttendance: (employeeId: number, status: "present" | "absent", date?: string) =>
    request<AttendanceRecord>(`/attendance/mark${date ? `?date=${encodeURIComponent(date)}` : ""}`, {
      method: "POST",
      body: JSON.stringify({ employee_id: employeeId, status })
    }),
  getMyAttendance: () => request<AttendanceRecord[]>("/attendance/my"),

  // Feedback API
  submitFeedback: (content: string, category: string = "General") =>
    request<Feedback>("/feedback", {
      method: "POST",
      body: JSON.stringify({ content, category })
    }),
  getFeedbacks: () => request<Feedback[]>("/feedback"),
};
