"use client";

import { useEffect, useState } from "react";
import { api, Task, Employee } from "@/lib/api";
import AuthErrorBanner from "@/components/AuthErrorBanner";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pending: "badge-pending",
    assigned: "badge-assigned",
    in_progress: "badge-in-progress",
    completed: "badge-completed",
  };
  return `badge ${map[status] || "badge-pending"}`;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [me, setMe] = useState<Employee | null>(null);
  
  useEffect(() => {
    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [tsks, emps, profile] = await Promise.all([
          api.getTasks(), 
          api.getEmployees(),
          api.getProfile()
        ]);
        setTasks(tsks);
        setEmployees(emps);
        setMe(profile);
      } catch (err: unknown) {
        console.error("Failed to load tasks", err);
        setErrorMsg(err instanceof Error ? err.message : "Failed to load task data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const getEmployeeName = (id: number | null) => {
    if (!id) return "Unassigned";
    return employees.find((e) => e.id === id)?.name ?? `Employee #${id}`;
  };

  const isHr = me?.is_hr || me?.email === "admin@smarthr.io";
  
  const myTasks = isHr ? tasks : tasks.filter(t => t.assignee_id === me?.id);

  const filtered = filter === "all" ? myTasks : myTasks.filter((t) => t.status === filter);

  const filters = ["all", "pending", "assigned", "in_progress", "completed"];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Task Overview</h1>
        <p className="page-subtitle">View all tasks, their status, and assignees across the team.</p>
      </div>

      <AuthErrorBanner message={errorMsg} />

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {filters.map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All Tasks" : f.replace("_", " ")}
            <span style={{
              marginLeft: "4px",
              background: filter === f ? "rgba(255,255,255,0.2)" : "var(--bg-card)",
              borderRadius: "4px",
              padding: "1px 5px",
              fontSize: "11px",
            }}>
              {f === "all" ? tasks.length : tasks.filter((t) => t.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "40px 0", color: "var(--text-secondary)" }}>
          <div className="spinner" /> Loading tasks...
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Assignee</th>
                <th>Required Skill</th>
                <th>Est. Hours</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => (
                <tr key={task.id}>
                  <td>
                    <div style={{ fontWeight: 500, marginBottom: "2px" }}>{task.title}</div>
                    {task.description && (
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {task.description}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    {getEmployeeName(task.assignee_id)}
                  </td>
                  <td>
                    {task.required_skill_id ? (
                      <span className="badge badge-assigned">Skill #{task.required_skill_id}</span>
                    ) : (
                      <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>—</span>
                    )}
                  </td>
                  <td style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    {task.estimated_hours}h
                  </td>
                  <td style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                    {task.due_date
                      ? new Date(task.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                      : "—"}
                  </td>
                  <td>
                    <span className={statusBadge(task.status)}>{task.status.replace("_", " ")}</span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">✅</div>
                      <div className="empty-state-text">No tasks found</div>
                      <div className="empty-state-sub">Try a different filter</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
