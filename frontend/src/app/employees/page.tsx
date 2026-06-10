"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api, Employee, Task } from "@/lib/api";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";
import { 
  Search, UserMinus, UserCheck, Zap, Mail, Hash, 
  ClipboardList, Users, ArrowRight, Plus, X, 
  CheckCircle2, Clock, PlayCircle, BrainCircuit
} from "lucide-react";

function getAvatarColor(name: string) {
  const colors = [
    { bg: "rgba(99,102,241,0.2)", color: "#818cf8" },
    { bg: "rgba(168,85,247,0.2)", color: "#c084fc" },
    { bg: "rgba(34,197,94,0.2)", color: "#4ade80" },
    { bg: "rgba(245,158,11,0.2)", color: "#fbbf24" },
    { bg: "rgba(239,68,68,0.2)", color: "#f87171" },
    { bg: "rgba(6,182,212,0.2)", color: "#22d3ee" },
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

function ManualAllocationModal({ 
  employee, 
  isOpen, 
  onClose, 
  onSuccess 
}: { 
  employee: Employee; 
  isOpen: boolean; 
  onClose: () => void; 
  onSuccess: () => void 
}) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [hours, setHours] = useState(4);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState<{id: number, name: string}[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<number | "">("");

  useEffect(() => {
    if (isOpen) {
      api.getSkills().then(setSkills).catch(console.error);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createTask({
        title,
        description: desc,
        estimated_hours: Number(hours),
        assignee_id: employee.id,
        status: "pending",
        required_skill_id: selectedSkill === "" ? undefined : Number(selectedSkill)
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to allocate task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-lg p-8 animate-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-white uppercase tracking-tight">Manual Task Allocation</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Assignee</label>
            <div className="px-4 py-3 bg-white/5 rounded-xl text-white font-bold border border-white/5 flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-[10px]">{employee.name[0]}</div>
                {employee.name}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Task Title</label>
            <input 
              required
              className="search-input w-full" 
              placeholder="e.g. Database Migration"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Requirement Skill</label>
            <select 
              className="search-input w-full bg-[#1a1a1a]" 
              value={selectedSkill}
              onChange={e => setSelectedSkill(e.target.value === "" ? "" : Number(e.target.value))}
            >
              <option value="">No specific skill required</option>
              {skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Estimated Hours</label>
              <input 
                type="number"
                className="search-input w-full" 
                value={hours}
                onChange={e => setHours(Number(e.target.value))}
              />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-black text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 mt-4"
          >
            {loading ? "COMMITTING..." : "ALLOCATE TASK"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [allocatingEmp, setAllocatingEmp] = useState<Employee | null>(null);
  const [promptReallocateId, setPromptReallocateId] = useState<number | null>(null);
  const { t } = useLanguage();
  const router = useRouter();

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [emps, tsks] = await Promise.all([api.getEmployees(), api.getTasks()]);
      setEmployees(emps);
      setTasks(tsks);
    } catch (err: unknown) {
      console.error("Failed to load employees", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to load employee data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAIReallocate = async (empId: number) => {
    try {
      await api.approveReallocation(empId);
      setSuccessMsg(`AI Reallocation complete. Tasks reassigned.`);
      await loadData();
    } catch (err) {
      console.error(err);
      setErrorMsg("AI Reallocation protocol failed.");
    }
  };

  const toggleAbsent = async (emp: Employee) => {
    setUpdatingId(emp.id);
    setErrorMsg(null);
    try {
      const newAbsent = !emp.is_absent;
      await api.updateAttendance(emp.id, newAbsent);
      
      if (newAbsent) {
        setSuccessMsg(`Unit ${emp.id} shifted to DETACHED state.`);
        setPromptReallocateId(emp.id);
      } else {
        setPromptReallocateId(null);
        setSuccessMsg(`Unit ${emp.id} synchronized to ACTIVE state.`);
      }
      
      await loadData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      console.error("Failed to update attendance", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to update attendance status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.employee_id_str?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="management-bg min-h-screen">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-lg shadow-blue-500/5">
                <Users size={28} />
            </div>
            <div>
                <h1 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: '-0.5px' }}>
                    Institutional Registry <span style={{ fontWeight: 500, color: "#5d5e7a", fontSize: "14px", marginLeft: "10px" }}>Management Personnel</span>
                </h1>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
                    Total Force Capacity: {employees.length} Personnel Units
                </p>
            </div>
        </div>
      </div>

      <AuthErrorBanner message={errorMsg} />

      <div className="content-wrapper">
          {successMsg && (
            <div className="p-4 bg-blue-600/10 border border-blue-500/20 rounded-2xl mb-8 flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="p-2 bg-blue-600 rounded-lg text-white">
                  <Zap size={18} />
              </div>
              <span className="text-sm font-black text-blue-100 uppercase tracking-tight">{successMsg}</span>
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                className="search-input w-full pl-12"
                placeholder="Search registry by name, email or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                    {employees.slice(0, 5).map((e, idx) => (
                        <div key={idx} className="w-8 h-8 rounded-full border-2 border-[#09090b] overflow-hidden bg-slate-800 flex items-center justify-center text-[10px] font-black text-white">
                            {e.name[0]}
                        </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-[#09090b] bg-slate-900 flex items-center justify-center text-[8px] font-black text-slate-500">
                        +{employees.length - 5}
                    </div>
                </div>
                <div className="text-[11px] font-black text-slate-500 uppercase tracking-widest pl-2">
                    Personnel Verified
                </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-40">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                    <span className="text-xs font-black text-slate-500 uppercase tracking-[4px] animate-pulse">Accessing Data Bank</span>
                </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filtered.map((emp) => {
                const av = getAvatarColor(emp.name);
                const empTasks = tasks.filter((t) => t.assignee_id === emp.id);
                const pendingCount = empTasks.filter((t) => t.status === "pending").length;
                const inProgressCount = empTasks.filter((t) => t.status === "in_progress").length;
                const finishedCount = empTasks.filter((t) => t.status === "completed").length;
                const hours = empTasks
                  .filter((t) => t.status !== "completed")
                  .reduce((sum, t) => sum + t.estimated_hours, 0);
                
                return (
                  <div key={emp.id} className="glass-card group hover:bg-white/5 hover:scale-[1.01] transition-all duration-300 p-4 flex flex-col xl:flex-row items-center gap-6 border-white/5 hover:border-blue-500/30">
                    <div className="flex items-center gap-4 flex-1 min-w-[250px]">
                        <Link href={`/employees/${emp.id}`} className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black shadow-inner shadow-black/20" style={{ background: av.bg, color: av.color }}>
                                {emp.name.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <div>
                                <h3 className="text-white font-black text-sm group-hover:text-blue-400 transition-colors uppercase tracking-tight">{emp.name}</h3>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <Hash size={10} className="text-slate-500" />
                                    <span className="text-[10px] text-slate-500 font-bold">{emp.employee_id_str || `EMP-${emp.id}`}</span>
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="hidden lg:flex items-center gap-3 text-slate-400 w-64">
                        <Mail size={14} className="opacity-50" />
                        <span className="text-[11px] font-medium truncate">{emp.email}</span>
                    </div>

                    <div className="flex items-center gap-4 w-40">
                        <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)] ${emp.is_absent ? 'bg-red-500 shadow-red-500/50' : 'bg-emerald-500 shadow-emerald-500/50'}`} />
                        <span className={`text-[10px] font-black uppercase tracking-widest ${emp.is_absent ? 'text-red-500' : 'text-emerald-500'}`}>
                            {emp.is_absent ? 'Unit Detached' : 'Unit Synchronized'}
                        </span>
                    </div>

                    <div className="flex items-center gap-4 min-w-[300px]">
                        <div className="flex items-center gap-2">
                           <Clock size={14} className="text-orange-400" />
                           <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                               <span className="text-orange-400">{pendingCount}</span> PENDING
                           </span>
                        </div>
                        <div className="flex items-center gap-2">
                           <PlayCircle size={14} className="text-blue-400" />
                           <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                               <span className="text-blue-400">{inProgressCount}</span> PROGRESS
                           </span>
                        </div>
                        <div className="flex items-center gap-2">
                           <CheckCircle2 size={14} className="text-emerald-500" />
                           <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                               <span className="text-emerald-500">{finishedCount}</span> FINISHED
                           </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 ml-auto">
                        <button
                          onClick={() => toggleAbsent(emp)}
                          disabled={updatingId === emp.id}
                          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border font-black text-[10px] uppercase tracking-wider transition-all ${
                            emp.is_absent 
                              ? "bg-emerald-600/10 border-emerald-500/20 text-emerald-500 hover:bg-emerald-600/20" 
                              : "bg-red-600/10 border-red-500/20 text-red-500 hover:bg-red-600/20"
                          }`}
                        >
                          {updatingId === emp.id ? (
                            <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                          ) : emp.is_absent ? (
                            <><UserCheck size={14} /> Synchronize</>
                          ) : (
                            <><UserMinus size={14} /> Detach</>
                          )}
                        </button>
                        
                        <button 
                            onClick={() => setAllocatingEmp(emp)}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-black text-[10px] uppercase tracking-wider hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/10"
                        >
                            <Plus size={14} />
                            Allocate
                        </button>
                        
                        <Link 
                            href={`/employees/${emp.id}`}
                            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all border border-white/5"
                        >
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-40 text-center opacity-30">
                <Search size={64} className="text-slate-500 mb-6" />
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">No Units Detected</h3>
                <p className="text-sm font-medium text-slate-400 mt-2">Adjust your spectral filters to locate personnel.</p>
            </div>
          )}
      </div>
      {allocatingEmp && (
        <ManualAllocationModal 
          employee={allocatingEmp} 
          isOpen={!!allocatingEmp} 
          onClose={() => setAllocatingEmp(null)} 
          onSuccess={loadData}
        />
      )}

      {promptReallocateId && (
        <div className="fixed bottom-8 right-8 z-50 animate-in slide-in-from-bottom-6 duration-500">
           <div className="glass-card p-6 border-l-4 border-l-purple-500 bg-purple-600/10 shadow-2xl shadow-purple-900/40 backdrop-blur-xl border-white/5">
              <div className="flex items-center gap-6">
                 <div className="p-3 bg-purple-600 rounded-xl text-white animate-pulse shadow-lg shadow-purple-600/40">
                    <BrainCircuit size={24} />
                 </div>
                 <div className="min-w-[200px]">
                    <h4 className="text-[10px] font-black text-white uppercase tracking-[3px]">Neural Rebalance Available</h4>
                    <p className="text-xs text-slate-400 font-medium mt-1">Authorize optimal task reallocation for detached unit?</p>
                 </div>
                 <div className="flex gap-3 ml-4">
                    <button 
                      onClick={() => { handleAIReallocate(promptReallocateId); setPromptReallocateId(null); }}
                      className="px-5 py-2.5 bg-purple-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-purple-700 transition-all"
                    >
                      Authorize
                    </button>
                    <button 
                      onClick={() => setPromptReallocateId(null)}
                      className="px-5 py-2.5 bg-white/5 text-slate-400 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all"
                    >
                      Dismiss
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
