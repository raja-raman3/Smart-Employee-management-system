"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Employee } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthErrorBanner from "@/components/AuthErrorBanner";
import { 
  Calendar, FileText, UserPlus, ArrowRight,
  Clock, CheckCircle, CheckCircle2, XCircle, FileClock, Focus, AlertCircle
} from "lucide-react";

export default function LeaveApplicationPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [me, setMe] = useState<Employee | null>(null);
  const [myLeaves, setMyLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [allocatedId, setAllocatedId] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);

  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    async function init() {
      try {
        const [empData, myProfile, leavesData] = await Promise.all([
          api.getEmployees(),
          api.getProfile(),
          api.getMyLeaves(),
        ]);
        setEmployees(empData.filter(e => e.id !== myProfile.id));
        setMe(myProfile);
        setMyLeaves(leavesData);
      } catch (err: unknown) {
        console.error(err);
        setErrorMsg(err instanceof Error ? err.message : "Failed to load data.");
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Convert local date string to ISO using local noon (avoids UTC-offset day-shift issues)
  const toIso = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d, 12, 0, 0).toISOString();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason || allocatedId === "") return;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.applyForLeave({
        start_date: toIso(startDate),
        end_date: toIso(endDate),
        reason,
        allocated_employee_id: Number(allocatedId),
      });
      // Refresh history
      const updatedLeaves = await api.getMyLeaves();
      setMyLeaves(updatedLeaves);
      // Reset form
      setStartDate("");
      setEndDate("");
      setReason("");
      setAllocatedId("");
      setSuccessMsg(
        "✓ Leave request submitted! Your designated colleague has been notified to review the task delegation."
      );
      setTimeout(() => setSuccessMsg(null), 7000);
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit leave application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLeave = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this leave request?")) return;
    try {
      await api.cancelLeave(id);
      const updatedLeaves = await api.getMyLeaves();
      setMyLeaves(updatedLeaves);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "pending_teammate":
        return (
          <span className="text-orange-400 flex items-center gap-1 font-black">
            <Clock size={12} /> Pending Colleague
          </span>
        );
      case "pending_hr":
        return (
          <span className="text-blue-400 flex items-center gap-1 font-black">
            <Clock size={12} /> Pending HR
          </span>
        );
      case "approved":
        return (
          <span className="text-emerald-500 flex items-center gap-1 font-black">
            <CheckCircle size={12} /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="text-red-500 flex items-center gap-1 font-black">
            <XCircle size={12} /> Rejected
          </span>
        );
      case "cancelled":
        return (
          <span className="text-slate-500 flex items-center gap-1 font-black underline italic">
            <XCircle size={12} /> Cancelled
          </span>
        );
      default:
        return (
          <span className="text-slate-400 flex items-center gap-1 font-black">
            <FileClock size={12} /> Unknown
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="management-bg min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-500 rounded-full animate-spin" />
          <span className="text-xs font-black text-slate-500 uppercase tracking-widest animate-pulse">
            Initializing Protocol...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="management-bg min-h-screen pb-20">
      <div className="page-header relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div style={{ display: "flex", alignItems: "center", gap: "15px", position: "relative" }}>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
            <FileText size={28} />
          </div>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>
              Leave Application{" "}
              <span style={{ fontWeight: 500, color: "#5d5e7a", fontSize: "14px", marginLeft: "10px" }}>
                Request Protocol
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 font-medium mt-1 uppercase tracking-widest">
              Two-stage approval: Colleague acceptance → HR authorization
            </p>
          </div>
        </div>
      </div>

      <AuthErrorBanner message={errorMsg} />

      {/* Success Banner */}
      {successMsg && (
        <div className="content-wrapper">
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm font-bold mb-2">
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        </div>
      )}

      <div className="content-wrapper flex flex-col xl:flex-row gap-8">
        {/* Main Application Form */}
        <div className="flex-1 glass-card p-8 order-2 xl:order-1 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-indigo-500 to-purple-600" />
          <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">
            Submit New Request
          </h2>
          <p className="text-[11px] text-slate-500 font-medium mb-6 uppercase tracking-widest">
            Select a colleague who will cover your tasks during your absence
          </p>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 flex items-center gap-2">
                  <Calendar size={14} className="text-indigo-400" /> Start Date
                </label>
                <input
                  type="date"
                  required
                  className="search-input w-full bg-[#1a1a1a]"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 flex items-center gap-2">
                  <Calendar size={14} className="text-indigo-400" /> End Date
                </label>
                <input
                  type="date"
                  required
                  className="search-input w-full bg-[#1a1a1a]"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 flex items-center gap-2">
                <UserPlus size={14} className="text-indigo-400" /> Delegate Tasks To
              </label>
              <select
                required
                className="search-input w-full bg-[#1a1a1a]"
                value={allocatedId}
                onChange={(e) =>
                  setAllocatedId(e.target.value === "" ? "" : Number(e.target.value))
                }
              >
                <option value="">Select a colleague...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-2 font-medium">
                This colleague must <strong className="text-slate-400">accept</strong> the delegation before HR will review
                your leave request.
              </p>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 flex items-center gap-2">
                <Focus size={14} className="text-indigo-400" /> Reason for Leave
              </label>
              <textarea
                required
                rows={4}
                placeholder="Please describe the reason for your absence..."
                className="search-input w-full resize-none bg-[#1a1a1a] py-3 placeholder:text-slate-600"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />{" "}
                    SUBMITTING...
                  </>
                ) : (
                  <>
                    SUBMIT APPLICATION <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Status Dashboard */}
        <div className="w-full xl:w-96 order-1 xl:order-2 space-y-4">
          <div className="glass-card p-6 h-full border-white/5">
            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 border-b border-white/5 pb-4">
              My Leave History
            </h2>

            {myLeaves.length === 0 ? (
              <div className="text-center py-10 opacity-50">
                <FileClock size={32} className="mx-auto text-slate-500 mb-3" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  No Request History
                </p>
                <p className="text-[10px] text-slate-600 mt-1">Submit your first leave application</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {myLeaves.map((leave) => (
                  <div
                    key={leave.id}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-[10px] font-black text-slate-300">
                        {new Date(leave.start_date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        —{" "}
                        {new Date(leave.end_date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div className="text-[10px] font-black uppercase tracking-wider bg-black/40 px-2 py-1 rounded-md">
                        {getStatusDisplay(leave.status)}
                      </div>
                    </div>

                    {(leave.status === "pending_teammate" || leave.status === "pending_hr") && (
                      <button 
                        onClick={() => handleCancelLeave(leave.id)}
                        className="mb-3 text-[9px] font-black uppercase tracking-widest text-red-500/60 hover:text-red-500 hover:bg-red-500/10 px-2 py-1 rounded transition-all border border-red-500/10"
                      >
                        Cancel Request
                      </button>
                    )}

                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">{leave.reason}</p>

                    {/* Stage indicators */}
                    <div className="flex items-center gap-2 mt-3">
                      <StageChip
                        label="Colleague"
                        done={
                          leave.status === "pending_hr" ||
                          leave.status === "approved"
                        }
                        active={leave.status === "pending_teammate"}
                        rejected={leave.status === "rejected"}
                      />
                      <div className="h-[1px] flex-1 bg-white/10" />
                      <StageChip
                        label="HR"
                        done={leave.status === "approved"}
                        active={leave.status === "pending_hr"}
                        rejected={false}
                      />
                    </div>

                    {/* Colleague feedback */}
                    {leave.teammate_feedback && leave.status === "rejected" && (
                      <div className="mt-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                        <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <AlertCircle size={10} /> Colleague Note
                        </p>
                        <p className="text-xs text-orange-300/80">{leave.teammate_feedback}</p>
                      </div>
                    )}

                    {/* HR feedback on rejection */}
                    {leave.hr_feedback && leave.status === "rejected" && (
                      <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                          <XCircle size={10} /> HR Alert
                        </p>
                        <p className="text-xs text-red-300/80">{leave.hr_feedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StageChip({
  label,
  done,
  active,
  rejected,
}: {
  label: string;
  done: boolean;
  active: boolean;
  rejected: boolean;
}) {
  let cls = "text-slate-600 border-white/10 bg-white/3";
  if (done) cls = "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  else if (active) cls = "text-orange-400 border-orange-500/30 bg-orange-500/10 animate-pulse";
  else if (rejected) cls = "text-red-400 border-red-500/30 bg-red-500/10";
  else if (label === "Colleague" || label === "HR") {
    // If it's cancelled, we don't show it as active
  }

  return (
    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg border ${cls}`}>
      {done ? "✓" : active ? "●" : "○"} {label}
    </span>
  );
}
