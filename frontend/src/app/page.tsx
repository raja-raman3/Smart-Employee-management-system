"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, Employee, Task, Department } from "@/lib/api";
import {
  User, GraduationCap, Building2, Users2, Calendar, ClipboardCheck,
  ArrowUpRight, AlertTriangle, Siren, ClipboardList, CheckCircle2, Bell
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [myLeaves, setMyLeaves] = useState<any[]>([]);
  const [pendingColleague, setPendingColleague] = useState<any[]>([]);
  const [me, setMe] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [emps, tsks, depts, leaves, profile] = await Promise.all([
          api.getEmployees(),
          api.getTasks(),
          api.getDepartments(),
          api.getMyLeaves(),
          api.getProfile(),
        ]);
        setEmployees(emps);
        setTasks(tsks);
        setDepartments(depts);
        setMyLeaves(leaves);
        setMe(profile);
        
        // Redirect non-HR employees away from Dashboard
        const isHr = profile.is_hr || profile.email === "admin@smarthr.io";
        if (!isHr) {
          router.push("/messages");
          return;
        }

        // Load colleague pending queue
        try {
          const colReqs = await api.getColleaguePendingLeaves();
          setPendingColleague(colReqs);
        } catch {
          setPendingColleague([]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return (
    <div className="management-bg min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-500 rounded-full animate-spin" />
        <span className="text-xs font-black text-slate-500 uppercase tracking-widest animate-pulse">Loading Dashboard...</span>
      </div>
    </div>
  );

  const presentCount = employees.filter(e => !e.is_absent).length;
  const absentCount = employees.length - presentCount;
  const pendingTasks = tasks.filter(t => t.status !== "completed").length;
  const finishedTasks = tasks.filter(t => t.status === "completed").length;

  // Detect emergency rejections (HR feedback with emergency keywords)
  const emergencyRejections = myLeaves.filter(req =>
    req.status === "rejected" &&
    req.hr_feedback &&
    /emergency|critical|operation|report/i.test(req.hr_feedback)
  );

  const normalRejections = myLeaves.filter(req =>
    req.status === "rejected" &&
    !emergencyRejections.includes(req)
  );

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>
            Smart Management{" "}
            <span style={{ fontWeight: 500, color: "#5d5e7a", fontSize: "14px", marginLeft: "10px" }}>
              Dashboard Overview
            </span>
          </h1>
          {me && (
            <p className="text-[11px] text-slate-500 font-medium mt-1 uppercase tracking-widest">
              Session: {me.name} · {me.is_hr ? "HR Manager" : "Employee"}
              {me.email === "admin@smarthr.io" ? " · Admin" : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Pending Approvals Bell */}
          {pendingColleague.length > 0 && (
            <Link
              href="/approvals"
              className="relative flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/30 rounded-xl text-orange-400 text-xs font-black uppercase tracking-widest hover:bg-orange-500/20 transition-all"
            >
              <Bell size={14} />
              {pendingColleague.length} Pending Review
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-black animate-pulse">
                {pendingColleague.length}
              </span>
            </Link>
          )}
          <Link
            href="/profile"
            className="flex items-center gap-4 group p-2 hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/5"
          >
            <div className="text-right">
              <div className="text-sm font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">
                {me?.name || "Loading..."}
              </div>
              <div className="text-[10px] color-[#3699ff] font-black uppercase tracking-[2px] flex items-center gap-2 justify-end">
                {me?.is_hr ? "HR Manager" : "Employee"} <ArrowUpRight size={10} />
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-lg shadow-blue-500/10 group-hover:scale-105 transition-transform">
              <User size={28} />
            </div>
          </Link>
        </div>
      </div>

      <div className="content-wrapper space-y-6">

        {/* 🚨 EMERGENCY ALERT — Must Report to Work */}
        {emergencyRejections.map(req => (
          <div
            key={req.id}
            className="p-5 bg-red-500/15 border-2 border-red-500/50 rounded-2xl flex items-start gap-4 shadow-lg shadow-red-500/10"
            style={{ animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite" }}
          >
            <div className="p-3 bg-red-500 text-white rounded-xl shrink-0">
              <Siren size={22} />
            </div>
            <div className="flex-1">
              <h4 className="text-base font-black text-red-400 uppercase tracking-widest flex items-center gap-2">
                ⚠️ URGENT — You Must Report to Work
              </h4>
              <p className="text-sm text-slate-300 mt-1">
                Your leave request for{" "}
                <strong className="text-white">
                  {new Date(req.start_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  {" – "}
                  {new Date(req.end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </strong>{" "}
                was <strong className="text-red-400">denied by HR</strong> due to an emergency or critical operational requirement.
              </p>
              {req.hr_feedback && (
                <div className="mt-3 flex items-start gap-2 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                  <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-300 font-bold">{req.hr_feedback}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Regular rejections (non-emergency) */}
        {normalRejections.slice(0, 2).map(req => (
          <div key={req.id} className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-2xl flex items-start gap-4">
            <div className="p-2 bg-orange-500/20 text-orange-400 rounded-lg shrink-0 mt-0.5">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h4 className="text-sm font-black text-orange-400 uppercase tracking-widest">
                Leave Application Declined
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Your leave for{" "}
                {new Date(req.start_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}{" "}
                was declined.
                {req.teammate_feedback && (
                  <> <strong className="text-orange-300">Colleague:</strong> {req.teammate_feedback}</>
                )}
                {req.hr_feedback && (
                  <> <strong className="text-orange-300">HR:</strong> {req.hr_feedback}</>
                )}
              </p>
            </div>
          </div>
        ))}

        {/* Pending Approvals Notification */}
        {pendingColleague.length > 0 && (
          <Link href="/approvals" className="block p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center gap-4 hover:bg-indigo-500/15 transition-all group">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg shrink-0">
              <ClipboardList size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-black text-indigo-300 uppercase tracking-wide">
                {pendingColleague.length} colleague{pendingColleague.length > 1 ? "s have" : " has"} delegated tasks to you
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Review and accept or forward the work delegation</p>
            </div>
            <ArrowUpRight size={18} className="text-indigo-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </Link>
        )}

        {/* Stats Grid */}
        <div className="stats-grid">
          <Link href="/employees" className="stat-item border-l-4 border-green-500 hover:bg-white/5 transition-all">
            <div className="stat-value text-green-500">{presentCount}</div>
            <div className="stat-label">Employee Present</div>
          </Link>
          <Link href="/employees" className="stat-item border-l-4 border-red-500 hover:bg-white/5 transition-all">
            <div className="stat-value text-red-500">{absentCount}</div>
            <div className="stat-label">Employee Absent</div>
          </Link>
          <Link href="/tasks" className="stat-item border-l-4 border-orange-500 hover:bg-white/5 transition-all">
            <div className="stat-value text-orange-500">{pendingTasks}</div>
            <div className="stat-label">Pending Tasks</div>
          </Link>
          <Link href="/tasks" className="stat-item border-l-4 border-blue-500 hover:bg-white/5 transition-all">
            <div className="stat-value text-blue-500">{finishedTasks}</div>
            <div className="stat-label">Finished Tasks</div>
          </Link>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="vibrant-card card-purple">
            <div className="card-icon-blob"><User size={32} /></div>
            <div className="card-label">Logged In As</div>
            <div className="card-value">{me?.name || "—"}</div>
          </div>

          <Link href="/hr-portal" className="vibrant-card card-teal hover:scale-105 transition-transform">
            <div className="card-icon-blob"><GraduationCap size={32} /></div>
            <div className="card-label">Institution</div>
            <div className="card-value">Smart HR Global</div>
          </Link>

          <div className="vibrant-card card-orange">
            <div className="card-icon-blob"><Building2 size={32} /></div>
            <div className="card-label">Core Faculty/Dept</div>
            <div className="card-value">HR &amp; Operations</div>
          </div>

          <Link href="/performance" className="vibrant-card card-red hover:scale-105 transition-transform">
            <div className="card-icon-blob"><Users2 size={32} /></div>
            <div className="card-label">System Health</div>
            <div className="card-value">
              {Math.round((presentCount / (employees.length || 1)) * 100)}% Engagement
            </div>
          </Link>

          <Link href="/tasks" className="vibrant-card card-blue hover:scale-105 transition-transform">
            <div className="card-icon-blob"><ClipboardCheck size={32} /></div>
            <div className="card-label">Active Assignments</div>
            <div className="card-value">{tasks.length} Total Tasks</div>
          </Link>

          <div className="vibrant-card card-green">
            <div className="card-icon-blob"><Calendar size={32} /></div>
            <div className="card-label">Current Session</div>
            <div className="card-value">
              {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}
            </div>
          </div>
        </div>

        {/* Task Table */}
        <div className="glass-card mt-4 overflow-hidden">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-blue-600/10 to-transparent">
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>
                Operations Command Center
              </h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                Real-time Task Deployment &amp; Asset Tracking
              </p>
            </div>
            <span className="px-4 py-1.5 bg-blue-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">
              LIVE OPS ACTIVE
            </span>
          </div>
          <div className="p-0">
            <table className="w-full text-left">
              <thead className="bg-white/2">
                <tr>
                  <th className="p-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">Active Task</th>
                  <th className="p-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">Assignee</th>
                  <th className="p-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">Est. Hours</th>
                  <th className="p-6 text-[11px] font-black uppercase text-slate-500 tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.filter(t => t.status !== "completed").slice(0, 10).map(task => (
                  <tr key={task.id} className="border-t border-white/5 hover:bg-white/1 transition-all group">
                    <td className="p-6">
                      <div style={{ fontWeight: 800, color: "#fff" }} className="group-hover:text-blue-400 transition-colors uppercase tracking-tight text-sm">
                        {task.title}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-tight">
                        Requirement Level: Critical
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-400 border border-white/5 uppercase">
                          {employees.find(e => e.id === task.assignee_id)?.name[0] || "U"}
                        </div>
                        <span className="text-slate-300 font-bold text-sm">
                          {employees.find(e => e.id === task.assignee_id)?.name || "Unassigned"}
                        </span>
                      </div>
                    </td>
                    <td className="p-6 text-slate-400 font-black text-sm">{task.estimated_hours}H</td>
                    <td className="p-6">
                      <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                        task.status === "in_progress" ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
                        task.status === "pending" ? "bg-orange-500/10 text-orange-500 border border-orange-500/20" :
                        "bg-slate-500/10 text-slate-500 border border-white/5"
                      }`}>
                        {task.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <footer className="app-footer">
        <div className="flex justify-between items-center">
          <div>Institutional Management System Portals © 2026. All rights reserved.</div>
          <div style={{ display: "flex", gap: "20px", fontWeight: 700 }}>
            <span className="hover:text-white cursor-pointer transition-all">Security Protocol</span>
            <span className="hover:text-white cursor-pointer transition-all">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-all">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
